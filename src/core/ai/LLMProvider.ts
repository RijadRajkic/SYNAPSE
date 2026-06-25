/**
 * SYNAPSE AI — provider interface.
 *
 * Implemented today by ClaudeCliProvider (shells out to the user's `claude` CLI).
 * Kept as an interface so an Anthropic-API-key backend can be added later
 * without touching the feature call sites.
 */
import { Findings, SmellFinding, GraphMetricsResult, ChatTurn } from './types';

export interface LLMProvider {
    /** True when the backend is reachable (e.g. the `claude` CLI is installed). */
    isAvailable(): Promise<boolean>;

    /** Plain-English walkthrough of the architecture (Markdown). */
    explainArchitecture(f: Findings): Promise<string>;

    /** Answer a free-form question about the codebase using the findings. */
    chat(question: string, f: Findings, history?: ChatTurn[]): Promise<string>;

    /** Structured architectural smells + refactor suggestions. */
    suggestRefactors(f: Findings, metrics: GraphMetricsResult): Promise<SmellFinding[]>;

    /** Generate an ARCHITECTURE.md body (Markdown) from the findings. */
    generateArchitectureDoc(f: Findings): Promise<string>;
}
