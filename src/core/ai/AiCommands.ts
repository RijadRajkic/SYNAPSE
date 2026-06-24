/**
 * Registers the four Claude-powered commands and surfaces their results.
 * Findings are read from the workspace's data/project_state.json (produced by a
 * SYNAPSE scan); analysis runs through the CLI bridge (ClaudeCliProvider).
 */
import * as vscode from 'vscode';
import * as path from 'path';
import { buildFindings } from './findings';
import { computeMetrics } from './GraphMetrics';
import { ClaudeCliProvider } from './ClaudeCliProvider';
import { writeArchitectureDoc } from './ArchitectureDocWriter';
import { Findings, SmellFinding } from './types';
import { AiChatPanel } from './AiChatPanel';

function getProvider(folder?: vscode.WorkspaceFolder): ClaudeCliProvider {
    const cfg = vscode.workspace.getConfiguration('synapse');
    return new ClaudeCliProvider({
        cliPath: cfg.get<string>('ai.cliPath') || undefined,
        model: cfg.get<string>('ai.model') || undefined,
        cwd: folder?.uri.fsPath,
    });
}

async function loadFindings(folder: vscode.WorkspaceFolder): Promise<Findings | null> {
    const stateUri = vscode.Uri.joinPath(folder.uri, 'data', 'project_state.json');
    let raw: Uint8Array;
    try {
        raw = await vscode.workspace.fs.readFile(stateUri);
    } catch {
        const pick = await vscode.window.showWarningMessage(
            'SYNAPSE: no architecture data yet. Open the canvas to analyze this project first.',
            'Open Canvas',
        );
        if (pick === 'Open Canvas') { vscode.commands.executeCommand('synapse.openCanvas'); }
        return null;
    }
    let state: any;
    try {
        state = JSON.parse(Buffer.from(raw).toString('utf8'));
    } catch {
        vscode.window.showErrorMessage('SYNAPSE: project_state.json could not be parsed.');
        return null;
    }
    const maxNodes = vscode.workspace.getConfiguration('synapse').get<number>('ai.maxNodes') ?? 400;
    return buildFindings(
        { project_name: state.project_name || folder.name, nodes: state.nodes, edges: state.edges, clusters: state.clusters },
        { maxNodes },
    );
}

async function ensureAvailable(provider: ClaudeCliProvider): Promise<boolean> {
    if (await provider.isAvailable()) { return true; }
    const pick = await vscode.window.showErrorMessage(
        'SYNAPSE: the Claude CLI was not found. Install Claude Code, or set "synapse.ai.cliPath" to its location.',
        'Open Settings',
    );
    if (pick === 'Open Settings') {
        vscode.commands.executeCommand('workbench.action.openSettings', 'synapse.ai.cliPath');
    }
    return false;
}

async function showMarkdown(content: string): Promise<void> {
    const doc = await vscode.workspace.openTextDocument({ content, language: 'markdown' });
    await vscode.window.showTextDocument(doc, { preview: false });
    await vscode.commands.executeCommand('markdown.showPreviewToSide', doc.uri);
}

function withProgress<T>(title: string, task: () => Promise<T>): Thenable<T> {
    return vscode.window.withProgress(
        { location: vscode.ProgressLocation.Notification, title, cancellable: false },
        task,
    );
}

export function registerAiCommands(context: vscode.ExtensionContext): void {
    const folder = (): vscode.WorkspaceFolder | undefined => vscode.workspace.workspaceFolders?.[0];

    context.subscriptions.push(
        vscode.commands.registerCommand('synapse.explainArchitecture', async () => {
            const f = folder(); if (!f) { return; }
            const provider = getProvider(f);
            if (!await ensureAvailable(provider)) { return; }
            const findings = await loadFindings(f); if (!findings) { return; }
            await withProgress('SYNAPSE: Claude is analyzing the architecture…', async () => {
                try {
                    const md = await provider.explainArchitecture(findings);
                    await showMarkdown(`# Architecture — ${findings.projectName}\n\n${md}`);
                } catch (e: any) {
                    vscode.window.showErrorMessage(`SYNAPSE: ${e?.message || e}`);
                }
            });
        }),

        vscode.commands.registerCommand('synapse.suggestRefactors', async () => {
            const f = folder(); if (!f) { return; }
            const provider = getProvider(f);
            if (!await ensureAvailable(provider)) { return; }
            const findings = await loadFindings(f); if (!findings) { return; }
            await withProgress('SYNAPSE: Claude is finding refactors…', async () => {
                try {
                    const smells = await provider.suggestRefactors(findings, computeMetrics(findings));
                    await showMarkdown(renderSmells(findings, smells));
                } catch (e: any) {
                    vscode.window.showErrorMessage(`SYNAPSE: ${e?.message || e}`);
                }
            });
        }),

        vscode.commands.registerCommand('synapse.generateArchitectureDoc', async () => {
            const f = folder(); if (!f) { return; }
            const provider = getProvider(f);
            if (!await ensureAvailable(provider)) { return; }
            const findings = await loadFindings(f); if (!findings) { return; }
            await withProgress('SYNAPSE: Claude is writing ARCHITECTURE.md…', async () => {
                try {
                    const md = await provider.generateArchitectureDoc(findings);
                    const target = writeArchitectureDoc(f.uri.fsPath, md);
                    const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(target));
                    await vscode.window.showTextDocument(doc);
                    vscode.window.showInformationMessage(`SYNAPSE: wrote ${path.basename(target)}.`);
                } catch (e: any) {
                    vscode.window.showErrorMessage(`SYNAPSE: ${e?.message || e}`);
                }
            });
        }),

        vscode.commands.registerCommand('synapse.openChat', async () => {
            const f = folder(); if (!f) { return; }
            const provider = getProvider(f);
            if (!await ensureAvailable(provider)) { return; }
            const findings = await loadFindings(f); if (!findings) { return; }
            AiChatPanel.show(context, provider, findings);
        }),
    );
}

function renderSmells(f: Findings, smells: SmellFinding[]): string {
    const icon = (s: string): string => (s === 'high' ? '🔴' : s === 'medium' ? '🟡' : '🟢');
    let md = `# Refactor suggestions — ${f.projectName}\n\n`;
    if (f.truncated) {
        md += `> _Analyzed the ${f.nodes.length} most-connected of ${f.nodeCount} nodes._\n\n`;
    }
    if (!smells.length) {
        md += '_No significant smells found._\n';
        return md;
    }
    for (const s of smells) {
        md += `## ${icon(s.severity)} ${s.title}\n\n`;
        md += `**Severity:** ${s.severity}\n\n`;
        if (s.files.length) {
            md += s.files.map((x) => `- \`${x}\``).join('\n') + '\n\n';
        }
        md += `${s.suggestion}\n\n`;
    }
    return md;
}
