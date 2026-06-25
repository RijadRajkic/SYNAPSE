/**
 * Build a compact "Findings" payload from a raw graph snapshot
 * (project_state.json / GraphSnapshot shape). Names + references only — never
 * file contents — and capped to the most-connected nodes so it fits a model
 * context window even on large repos.
 */
import { Findings, FindingNode, FindingEdge, FindingCluster } from './types';

export interface GraphInput {
    project_name?: string;
    nodes?: any[];
    edges?: any[];
    clusters?: any[];
}

export interface BuildOptions {
    maxNodes?: number; // default 400
}

export function buildFindings(graph: GraphInput, opts: BuildOptions = {}): Findings {
    const maxNodes = opts.maxNodes ?? 400;
    const allNodes: any[] = Array.isArray(graph.nodes) ? graph.nodes : [];
    const allEdges: any[] = Array.isArray(graph.edges) ? graph.edges : [];
    const allClusters: any[] = Array.isArray(graph.clusters) ? graph.clusters : [];

    const inDeg = new Map<string, number>();
    const outDeg = new Map<string, number>();
    for (const e of allEdges) {
        const from = e?.from != null ? String(e.from) : undefined;
        const to = e?.to != null ? String(e.to) : undefined;
        if (from) { outDeg.set(from, (outDeg.get(from) || 0) + 1); }
        if (to) { inDeg.set(to, (inDeg.get(to) || 0) + 1); }
    }
    const degree = (n: any): number => {
        const id = String(n?.id);
        return (inDeg.get(id) || 0) + (outDeg.get(id) || 0);
    };

    const ranked = [...allNodes].sort((a, b) => degree(b) - degree(a));
    const kept = ranked.slice(0, maxNodes);
    const keptIds = new Set(kept.map((n) => String(n?.id)));

    const nodes: FindingNode[] = kept.map((n) => clean({
        id: String(n?.id),
        label: String(n?.label ?? n?.id ?? '').slice(0, 80),
        type: n?.type != null ? String(n.type) : undefined,
        file: n?.data?.file ?? n?.data?.path ?? n?.filePath ?? undefined,
        classes: toStrArr(n?.data?.summary?.classes),
        functions: toStrArr(n?.data?.summary?.functions),
        inDegree: inDeg.get(String(n?.id)) || 0,
        outDegree: outDeg.get(String(n?.id)) || 0,
    }));

    const edges: FindingEdge[] = allEdges
        .filter((e) => keptIds.has(String(e?.from)) && keptIds.has(String(e?.to)))
        .map((e) => clean({
            from: String(e.from),
            to: String(e.to),
            type: e?.type != null ? String(e.type) : undefined,
        }));

    const clusters: FindingCluster[] = allClusters.map((c) => clean({
        id: String(c?.id),
        label: String(c?.label ?? c?.id ?? ''),
        size: Array.isArray(c?.children) ? c.children.length
            : (Array.isArray(c?.nodes) ? c.nodes.length : 0),
    }));

    const dropped = allNodes.length - kept.length;
    return {
        projectName: graph.project_name,
        nodeCount: allNodes.length,
        edgeCount: allEdges.length,
        clusterCount: allClusters.length,
        truncated: dropped > 0
            ? { droppedNodes: dropped, note: `kept the ${kept.length} most-connected of ${allNodes.length} nodes` }
            : undefined,
        clusters,
        nodes,
        edges,
    };
}

function toStrArr(v: any): string[] | undefined {
    return Array.isArray(v) && v.length ? v.map(String).slice(0, 40) : undefined;
}

function clean<T extends Record<string, any>>(o: T): T {
    for (const k of Object.keys(o)) {
        if (o[k] === undefined) { delete o[k]; }
    }
    return o;
}
