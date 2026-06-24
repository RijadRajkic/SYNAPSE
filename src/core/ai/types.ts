/**
 * SYNAPSE AI — shared types for the LLM provider layer.
 *
 * "Findings" is a compact, LLM-friendly snapshot of the architecture graph:
 * names + references only (never file contents), capped in size so it fits a
 * model context window even for large repos.
 */

export interface FindingNode {
    id: string;
    label: string;
    type?: string;        // 'source' | 'documentation' | 'external' | ...
    file?: string;        // workspace-relative path, when known
    classes?: string[];
    functions?: string[];
    inDegree?: number;
    outDegree?: number;
}

export interface FindingEdge {
    from: string;         // source node id
    to: string;           // target node id
    type?: string;
}

export interface FindingCluster {
    id: string;
    label: string;
    size: number;         // number of member nodes
}

export interface Findings {
    projectName?: string;
    nodeCount: number;
    edgeCount: number;
    clusterCount: number;
    /** Set when the graph was too large and we sampled the most-connected nodes. */
    truncated?: { droppedNodes: number; note: string };
    clusters: FindingCluster[];
    nodes: FindingNode[];
    edges: FindingEdge[];
}

export type Severity = 'low' | 'medium' | 'high';

export interface SmellFinding {
    title: string;
    severity: Severity;
    files: string[];
    suggestion: string;
}

export interface GraphMetricsResult {
    nodeCount: number;
    edgeCount: number;
    topFanIn: { id: string; label: string; inDegree: number }[];
    topFanOut: { id: string; label: string; outDegree: number }[];
    /** Strongly-connected components of size > 1 (import cycles), as node labels. */
    cycles: string[][];
    /** Nodes whose total degree is far above the mean — likely god-objects/hubs. */
    godObjects: { id: string; label: string; degree: number }[];
    /** Edges that appear to cross architectural layers the wrong way. */
    layeringNotes: string[];
}

export interface ChatTurn {
    role: 'user' | 'assistant';
    text: string;
}
