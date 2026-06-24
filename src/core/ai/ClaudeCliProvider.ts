/**
 * ClaudeCliProvider — bridges SYNAPSE to the user's installed `claude` CLI
 * (Claude Code) in headless print mode. Reuses the user's existing login; no
 * API key required.
 *
 * Mechanism (verified): spawn `claude -p --output-format json`, feed the prompt
 * on stdin, parse the `.result` field from the JSON envelope. All spawning uses
 * an argument array (never a shell string) to match the repo's hardening
 * convention.
 */
import * as cp from 'child_process';
import { LLMProvider } from './LLMProvider';
import { Findings, SmellFinding, GraphMetricsResult, ChatTurn } from './types';

export interface ClaudeCliConfig {
    cliPath?: string;    // default 'claude'
    model?: string;      // optional --model alias
    timeoutMs?: number;  // default 120000
    cwd?: string;        // working dir for the child (workspace root)
}

const SYSTEM_PROMPT =
    'You are SYNAPSE, an expert software-architecture analyst embedded in a VS Code extension. ' +
    'You are given a JSON snapshot of a codebase\'s architecture graph: nodes are files/modules, ' +
    'edges are import/reference dependencies, clusters are folders. Analyze ONLY the provided data. ' +
    'Do not use any tools and do not read files from disk. Be concrete, specific, and concise; ' +
    'refer to real modules from the data by name.';

export class ClaudeCliProvider implements LLMProvider {
    constructor(private cfg: ClaudeCliConfig = {}) {}

    private get bin(): string { return this.cfg.cliPath || 'claude'; }

    async isAvailable(): Promise<boolean> {
        return new Promise((resolve) => {
            try {
                cp.execFile(this.bin, ['--version'], { timeout: 8000 }, (err) => resolve(!err));
            } catch {
                resolve(false);
            }
        });
    }

    /** Run one headless prompt and return the model's text result. */
    private run(userPrompt: string, timeoutMs?: number): Promise<string> {
        const args = ['-p', '--output-format', 'json', '--append-system-prompt', SYSTEM_PROMPT];
        if (this.cfg.model) { args.push('--model', this.cfg.model); }
        const timeout = timeoutMs ?? this.cfg.timeoutMs ?? 120000;

        return new Promise<string>((resolve, reject) => {
            let child: cp.ChildProcess;
            try {
                child = cp.spawn(this.bin, args, {
                    cwd: this.cfg.cwd,
                    stdio: ['pipe', 'pipe', 'pipe'],
                });
            } catch (e: any) {
                reject(new Error(`Could not launch '${this.bin}'. Is the Claude CLI installed and on PATH? ${e?.message || e}`));
                return;
            }

            let stdout = '';
            let stderr = '';
            let settled = false;
            const finish = (fn: () => void) => { if (!settled) { settled = true; fn(); } };

            const timer = setTimeout(() => {
                try { child.kill('SIGTERM'); } catch { /* ignore */ }
                finish(() => reject(new Error(`Claude CLI timed out after ${timeout}ms.`)));
            }, timeout);

            child.stdout?.on('data', (d) => { stdout += d.toString(); });
            child.stderr?.on('data', (d) => { stderr += d.toString(); });

            child.on('error', (e: any) => {
                clearTimeout(timer);
                finish(() => reject(new Error(
                    `Claude CLI error: ${e?.message || e}. Is 'claude' on PATH? Set "synapse.ai.cliPath" if it lives elsewhere.`,
                )));
            });

            child.on('close', (code) => {
                clearTimeout(timer);
                if (code !== 0) {
                    finish(() => reject(new Error(`Claude CLI exited with code ${code}: ${(stderr || stdout).slice(0, 800)}`)));
                    return;
                }
                try {
                    const env = JSON.parse(stdout);
                    if (env?.is_error) {
                        finish(() => reject(new Error(`Claude returned an error: ${env.result || env.subtype || 'unknown'}`)));
                        return;
                    }
                    finish(() => resolve(String(env?.result ?? '').trim()));
                } catch (e: any) {
                    finish(() => reject(new Error(`Failed to parse Claude output: ${e?.message || e}\n${stdout.slice(0, 500)}`)));
                }
            });

            child.stdin?.on('error', () => { /* ignore EPIPE if the child died early */ });
            child.stdin?.write(userPrompt);
            child.stdin?.end();
        });
    }

    async explainArchitecture(f: Findings): Promise<string> {
        const prompt =
            'Explain this software architecture to an engineer joining the team. Cover the overall ' +
            'shape and layering, the most important modules and why, notable dependency clusters, and ' +
            'anything that stands out (coupling, risks). Write 3-6 short Markdown paragraphs. ' +
            truncNote(f) + '\n\nARCHITECTURE GRAPH (JSON):\n' + jsonOf(f);
        return this.run(prompt);
    }

    async chat(question: string, f: Findings, history?: ChatTurn[]): Promise<string> {
        const hist = history && history.length
            ? '\n\nPRIOR CONVERSATION:\n' + history.map((h) => `${h.role.toUpperCase()}: ${h.text}`).join('\n')
            : '';
        const prompt =
            'Answer the user\'s question about this codebase using the architecture graph below. Be ' +
            'specific and name actual modules/files from the data. If the data does not contain the ' +
            'answer, say so plainly. ' + truncNote(f) +
            '\n\nARCHITECTURE GRAPH (JSON):\n' + jsonOf(f) + hist +
            '\n\nUSER QUESTION: ' + question;
        return this.run(prompt);
    }

    async suggestRefactors(f: Findings, metrics: GraphMetricsResult): Promise<SmellFinding[]> {
        const prompt =
            'Identify the most important architectural smells and concrete refactoring opportunities. ' +
            'Use the precomputed metrics (import cycles, hubs, fan-in/out) together with the graph. ' +
            'Respond with ONLY a JSON object of the form ' +
            '{"findings":[{"title":string,"severity":"low"|"medium"|"high","files":string[],"suggestion":string}]} ' +
            'with at most 8 findings, most important first. No prose outside the JSON. ' + truncNote(f) +
            '\n\nPRECOMPUTED METRICS (JSON):\n' + jsonOf(metrics) +
            '\n\nARCHITECTURE GRAPH (JSON):\n' + jsonOf(f);
        const raw = await this.run(prompt);
        const parsed = tryParseJson(raw);
        if (parsed && Array.isArray(parsed.findings)) {
            return parsed.findings.filter((x: any) => x && x.title && x.suggestion).map((x: any) => ({
                title: String(x.title),
                severity: (['low', 'medium', 'high'].includes(x.severity) ? x.severity : 'medium') as SmellFinding['severity'],
                files: Array.isArray(x.files) ? x.files.map(String) : [],
                suggestion: String(x.suggestion),
            }));
        }
        // Fallback: model returned prose — surface it as one informational note.
        return [{ title: 'Architecture analysis', severity: 'low', files: [], suggestion: raw }];
    }

    async generateArchitectureDoc(f: Findings): Promise<string> {
        const prompt =
            'Write an ARCHITECTURE.md for this codebase from the graph below. Include: a one-paragraph ' +
            'overview; a "Modules" section grouping the main clusters with what each does; a ' +
            '"Key dependencies" section; and a "Notes / risks" section. Clean Markdown with headings. ' +
            'Base everything strictly on the provided data — do not invent files. ' + truncNote(f) +
            '\n\nARCHITECTURE GRAPH (JSON):\n' + jsonOf(f);
        return this.run(prompt, 180000);
    }
}

function jsonOf(o: unknown): string { return JSON.stringify(o); }

function truncNote(f: Findings): string {
    return f.truncated
        ? `(NOTE: the graph was sampled to the ${f.nodes.length} most-connected nodes; ${f.truncated.droppedNodes} smaller nodes were omitted.)`
        : '';
}

/** Tolerant JSON parse: strips ```json fences and trims to the outermost object. */
function tryParseJson(raw: string): any | null {
    if (!raw) { return null; }
    let s = raw.trim();
    const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) { s = fence[1].trim(); }
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) { s = s.slice(start, end + 1); }
    try { return JSON.parse(s); } catch { return null; }
}
