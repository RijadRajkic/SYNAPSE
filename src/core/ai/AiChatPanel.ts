/**
 * Ask-your-codebase chat — a themed webview panel. The user asks free-form
 * questions about the architecture; the host answers via the LLM provider using
 * the current findings, keeping conversation history for follow-ups.
 */
import * as vscode from 'vscode';
import { LLMProvider } from './LLMProvider';
import { Findings, ChatTurn } from './types';

export class AiChatPanel {
    private static current: AiChatPanel | undefined;
    private readonly panel: vscode.WebviewPanel;
    private history: ChatTurn[] = [];
    private disposables: vscode.Disposable[] = [];

    static show(context: vscode.ExtensionContext, provider: LLMProvider, findings: Findings): void {
        const column = vscode.ViewColumn.Beside;
        if (AiChatPanel.current) {
            AiChatPanel.current.findings = findings;
            AiChatPanel.current.provider = provider;
            AiChatPanel.current.panel.reveal(column);
            return;
        }
        const panel = vscode.window.createWebviewPanel(
            'synapseAiChat',
            'SYNAPSE: Ask',
            column,
            { enableScripts: true, retainContextWhenHidden: true },
        );
        AiChatPanel.current = new AiChatPanel(panel, provider, findings);
    }

    private constructor(panel: vscode.WebviewPanel, private provider: LLMProvider, private findings: Findings) {
        this.panel = panel;
        this.panel.webview.html = this.html();

        this.panel.webview.onDidReceiveMessage(async (msg) => {
            if (msg?.type === 'ask' && typeof msg.text === 'string' && msg.text.trim()) {
                const question = msg.text.trim();
                this.history.push({ role: 'user', text: question });
                try {
                    const answer = await this.provider.chat(question, this.findings, this.history.slice(0, -1));
                    this.history.push({ role: 'assistant', text: answer });
                    this.post({ type: 'answer', text: answer });
                } catch (e: any) {
                    this.post({ type: 'error', text: e?.message || String(e) });
                }
            }
        }, null, this.disposables);

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);
    }

    private post(m: unknown): void { this.panel.webview.postMessage(m); }

    private dispose(): void {
        AiChatPanel.current = undefined;
        this.panel.dispose();
        while (this.disposables.length) { this.disposables.pop()?.dispose(); }
    }

    private html(): string {
        const nonce = String(Date.now()) + Math.floor(0).toString();
        const csp = `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';`;
        const proj = escapeHtml(this.findings.projectName || 'project');
        const meta = `${this.findings.nodeCount} modules · ${this.findings.edgeCount} dependencies`;
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${csp}" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size, 13px);
         color: var(--vscode-foreground); background: var(--vscode-editor-background);
         display: flex; flex-direction: column; height: 100vh; }
  header { padding: 10px 14px; border-bottom: 1px solid var(--vscode-panel-border, rgba(128,128,128,.3));
           display: flex; flex-direction: column; gap: 2px; }
  header .title { font-weight: 600; }
  header .meta { opacity: .65; font-size: .85em; }
  #log { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
  .msg { display: flex; gap: 10px; }
  .msg .who { flex: 0 0 auto; font-size: .7em; text-transform: uppercase; letter-spacing: .05em;
              opacity: .6; padding-top: 3px; width: 46px; }
  .msg .bubble { flex: 1; padding: 8px 12px; border-radius: 8px; line-height: 1.5;
                 background: var(--vscode-editorWidget-background, rgba(128,128,128,.08));
                 border: 1px solid var(--vscode-panel-border, rgba(128,128,128,.18)); white-space: pre-wrap; word-break: break-word; }
  .msg.user .bubble { background: var(--vscode-textBlockQuote-background, rgba(128,128,128,.12)); }
  .msg.error .bubble { border-color: var(--vscode-inputValidation-errorBorder, #be1100);
                       background: var(--vscode-inputValidation-errorBackground, rgba(190,17,0,.1)); }
  .bubble code { font-family: var(--vscode-editor-font-family, monospace);
                 background: var(--vscode-textCodeBlock-background, rgba(128,128,128,.18)); padding: 1px 4px; border-radius: 3px; }
  .bubble h1,.bubble h2,.bubble h3 { margin: .4em 0 .2em; font-size: 1.05em; }
  .bubble strong { font-weight: 600; }
  .empty { opacity: .55; text-align: center; margin-top: 30px; line-height: 1.6; }
  footer { padding: 10px 12px; border-top: 1px solid var(--vscode-panel-border, rgba(128,128,128,.3)); display: flex; gap: 8px; }
  #q { flex: 1; resize: none; min-height: 38px; max-height: 140px; padding: 8px 10px; border-radius: 6px;
       color: var(--vscode-input-foreground); background: var(--vscode-input-background);
       border: 1px solid var(--vscode-input-border, var(--vscode-panel-border, rgba(128,128,128,.4))); font-family: inherit; font-size: inherit; }
  #q:focus { outline: 1px solid var(--vscode-focusBorder); }
  #send { flex: 0 0 auto; padding: 0 16px; border: none; border-radius: 6px; cursor: pointer; font-weight: 600;
          color: var(--vscode-button-foreground); background: var(--vscode-button-background); }
  #send:hover { background: var(--vscode-button-hoverBackground); }
  #send:disabled { opacity: .5; cursor: default; }
  .typing { opacity: .6; font-style: italic; }
</style>
</head>
<body>
  <header>
    <div class="title">Ask your codebase</div>
    <div class="meta">${proj} — ${meta}</div>
  </header>
  <div id="log"><div class="empty" id="empty">Ask anything about this architecture.<br/>e.g. “What depends on the auth module?” or “Where would I add a new API route?”</div></div>
  <footer>
    <textarea id="q" placeholder="Ask about this codebase…  (Enter to send, Shift+Enter for newline)"></textarea>
    <button id="send">Ask</button>
  </footer>
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  const log = document.getElementById('log');
  const q = document.getElementById('q');
  const send = document.getElementById('send');
  const empty = document.getElementById('empty');
  let busy = false;

  function esc(s){ return s.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }
  function md(s){
    let h = esc(s);
    h = h.replace(/\`\`\`[\\s\\S]*?\`\`\`/g, m => '<pre><code>'+m.replace(/\`\`\`(\\w*)?/g,'').trim()+'</code></pre>');
    h = h.replace(/\`([^\`]+)\`/g, '<code>$1</code>');
    h = h.replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>');
    h = h.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
    return h;
  }
  function add(role, text, cls){
    if (empty) { empty.remove(); }
    const wrap = document.createElement('div');
    wrap.className = 'msg ' + (cls || role);
    wrap.innerHTML = '<div class="who">' + (role==='user'?'You':role==='assistant'?'Claude':'') + '</div><div class="bubble"></div>';
    wrap.querySelector('.bubble').innerHTML = (cls === 'error') ? esc(text) : (role==='assistant' ? md(text) : esc(text));
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }
  let typingEl = null;
  function setBusy(b){
    busy = b; send.disabled = b;
    if (b) { typingEl = add('assistant', 'thinking…', 'typing'); }
    else if (typingEl) { typingEl.remove(); typingEl = null; }
  }
  function ask(){
    const text = q.value.trim();
    if (!text || busy) { return; }
    add('user', text);
    q.value = '';
    setBusy(true);
    vscode.postMessage({ type: 'ask', text });
  }
  send.addEventListener('click', ask);
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } });
  window.addEventListener('message', e => {
    const m = e.data;
    setBusy(false);
    if (m.type === 'answer') { add('assistant', m.text); }
    else if (m.type === 'error') { add('assistant', m.text, 'error'); }
  });
  q.focus();
</script>
</body>
</html>`;
    }
}

function escapeHtml(s: string): string {
    return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));
}
