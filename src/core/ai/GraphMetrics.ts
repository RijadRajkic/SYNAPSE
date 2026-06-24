/**
 * Cheap, deterministic graph metrics computed locally (no LLM) from Findings.
 * These both surface smells directly and give Claude a focused starting point
 * for the refactor-hints feature.
 */
import { Findings, GraphMetricsResult } from './types';

export function computeMetrics(f: Findings): GraphMetricsResult {
    const byId = new Map(f.nodes.map((n) => [n.id, n] as const));
    const labelOf = (id: string): string => byId.get(id)?.label ?? id;

    const topFanIn = [...f.nodes]
        .filter((n) => (n.inDegree || 0) > 0)
        .sort((a, b) => (b.inDegree || 0) - (a.inDegree || 0))
        .slice(0, 10)
        .map((n) => ({ id: n.id, label: n.label, inDegree: n.inDegree || 0 }));

    const topFanOut = [...f.nodes]
        .filter((n) => (n.outDegree || 0) > 0)
        .sort((a, b) => (b.outDegree || 0) - (a.outDegree || 0))
        .slice(0, 10)
        .map((n) => ({ id: n.id, label: n.label, outDegree: n.outDegree || 0 }));

    // God-objects: total degree more than ~2 standard deviations above the mean.
    const degs = f.nodes.map((n) => (n.inDegree || 0) + (n.outDegree || 0));
    const mean = degs.reduce((a, b) => a + b, 0) / (degs.length || 1);
    const variance = degs.reduce((a, b) => a + (b - mean) ** 2, 0) / (degs.length || 1);
    const std = Math.sqrt(variance);
    const threshold = mean + 2 * std;
    const godObjects = f.nodes
        .map((n) => ({ id: n.id, label: n.label, degree: (n.inDegree || 0) + (n.outDegree || 0) }))
        .filter((n) => n.degree > threshold && n.degree > 3)
        .sort((a, b) => b.degree - a.degree)
        .slice(0, 10);

    // Import cycles: strongly-connected components of size > 1.
    const adj = new Map<string, string[]>();
    for (const n of f.nodes) { adj.set(n.id, []); }
    for (const e of f.edges) {
        if (adj.has(e.from) && adj.has(e.to)) { adj.get(e.from)!.push(e.to); }
    }
    const cycles = tarjanSCC(adj)
        .filter((c) => c.length > 1)
        .slice(0, 20)
        .map((c) => c.map(labelOf));

    return {
        nodeCount: f.nodeCount,
        edgeCount: f.edgeCount,
        topFanIn,
        topFanOut,
        cycles,
        godObjects,
        layeringNotes: [],
    };
}

/** Tarjan's strongly-connected-components (iterative-safe for the capped graph). */
function tarjanSCC(adj: Map<string, string[]>): string[][] {
    let index = 0;
    const stack: string[] = [];
    const onStack = new Set<string>();
    const idx = new Map<string, number>();
    const low = new Map<string, number>();
    const out: string[][] = [];

    const strong = (v: string): void => {
        idx.set(v, index);
        low.set(v, index);
        index++;
        stack.push(v);
        onStack.add(v);
        for (const w of adj.get(v) || []) {
            if (!idx.has(w)) {
                strong(w);
                low.set(v, Math.min(low.get(v)!, low.get(w)!));
            } else if (onStack.has(w)) {
                low.set(v, Math.min(low.get(v)!, idx.get(w)!));
            }
        }
        if (low.get(v) === idx.get(v)) {
            const comp: string[] = [];
            let w: string;
            do {
                w = stack.pop()!;
                onStack.delete(w);
                comp.push(w);
            } while (w !== v);
            out.push(comp);
        }
    };

    for (const v of adj.keys()) {
        if (!idx.has(v)) { strong(v); }
    }
    return out;
}
