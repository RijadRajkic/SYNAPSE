/**
 * SYNAPSE Unified Theme & Visual Conventions
 * @version 0.3.22
 */

const SYNAPSE_THEME = {
    // Zoom Levels
    ZOOM: {
        SATELLITE_THRESHOLD: 0.4,
        DETAIL_THRESHOLD: 1.5,
        ICON_PLACEMENT: { x: 5, y: 5 }
    },

    // Core Visual Elements
    // Monochrome geometric glyphs (render in the node's color — no color emoji)
    ICONS: {
        source: '▢',
        gate: '⊓',
        service: '⇄',
        processor: '⊛',
        data: '▤',
        doc: '❏',
        test: '◉',
        logic: '◈',
        folder: '▣',
        external: '◌',
        ghost: '○',
        terminal: '≡',
        loop: '↻',
        decision: '◇',
        output: '⊳',
        signal: '◈',
        payload: '▦',
        async: '◷',
        reference: '❝',
        db: '⊟',
        fracture: '✦'
    },

    // Status Indicators
    STATUS: {
        ACTIVE: { icon: '✅', border: '#5AA9DE', color: '#0C0E13' },
        PROPOSED: { icon: '❓', border: '#CBA96A', color: '#0C0E13' },
        LOCKED: { icon: '🔒', border: '#ECEAE3', color: '#171B24' },
        GHOST: { icon: '👻', border: '#767D8C', color: '#12151C' },
        DELETED: { icon: '❌', border: '#12151C', color: '#0C0E13' },
        WARNING: { icon: '⚠️', border: '#DD5E54', color: '#0C0E13' },
        NECROSIS: { icon: '💀', border: '#DD5E54', color: '#0C0E13' },
        TOMBSTONE: { icon: '🪦', border: '#0C0E13', color: '#0C0E13' },
        ERROR: { icon: '❌', border: '#DD5E54', color: '#DD5E54' },
        AI: { icon: '🤖', border: '#5AA9DE', color: '#0C0E13' },
        MINE: { icon: '💣', border: '#DD5E54', color: '#DD5E54' },
        DIRTY: { icon: '🔴', border: '#DD5E54', color: '#DD5E54' },
        FRACTURE: { icon: '💥', border: '#C58FA8', color: '#C58FA8' },
        APPROVAL: { icon: '⚡' },
        HIGH_DTR: { border: '#9B8CE0', glow: '#9B8CE0' }
    },

    // Special States
    SPECIAL: {
        BOTTLENECK: { color: '#C9874E', border: '#C9874E' },
        ARCH_VIOLATION: { color: '#CBA96A', border: '#CBA96A' },
        VIRTUAL_DEBUG: { color: '#5AA9DE', border: '#5AA9DE' },
        HIGHLIGHTED: { color: '#CBA96A', border: '#CBA96A' }
    },

    // Detail View Styles
    DETAILS: {
        DIVIDER: '#272D3A',
        LOGIC: '#CBA96A',
        DATA: '#5AA9DE',
        EXTERNAL: '#C9874E',
        PROPOSED: '#AEB4C0'
    },

    // Flow Renderer Styles
    FLOW: {
        TERMINAL: { bg: '#74B58C', text: '#0C0E13' },
        PROCESS: { bg: '#171B24', border: '#ECEAE3' },
        DECISION: { bg: '#0C0E13', border: '#CBA96A', text: '#CBA96A' },
        GROUP: { bg: 'rgba(250, 189, 47, 0.03)', border: 'rgba(250, 189, 47, 0.4)', text: 'rgba(250, 189, 47, 0.8)' },
        CONNECTION: {
            DEFAULT: '#353D4D',
            API: '#74B58C',
            DB: '#C58FA8',
            LOOP: '#C9874E',
            HIGHLIGHT: '#CBA96A'
        }
    },

    // Node Type Styles
    TYPES: {
        CONFIG: { color: '#16303F', border: '#5AA9DE', icon: '▤', lineWidth: 4 },
        DATA:   { color: '#16303F', border: '#5AA9DE', icon: '▤', lineWidth: 4 },
        EXTERNAL: { color: 'rgba(40, 40, 40, 0.7)', border: '#74B58C', dash: [5, 5] },
        SOURCE: { color: '#171B24', border: '#AEB4C0' }
    },

    // Edge Styles
    EDGES: {
        DEPENDENCY: { color: '#ECEAE3', thickness: 2, icon: '🔗', dash: [] },
        REFERENCE: { color: '#767D8C', thickness: 1.5, icon: '🔗', dash: [4, 4] },
        DATA_FLOW: { color: '#5AA9DE', thickness: 3, icon: '📊', dash: [] },
        EVENT: { color: '#C9874E', thickness: 2, icon: '⚡', dash: [] },
        CONDITIONAL: { color: '#C58FA8', thickness: 1, icon: '❓', dash: [] },
        ORIGIN: { color: '#C9874E', thickness: 1.5, icon: '📍' },
        API_CALL: { color: '#74B58C', thickness: 2, icon: '🌐', dash: [4, 4] },
        DB_QUERY: { color: '#C58FA8', thickness: 3, icon: '🛢️', dash: [] },
        LOOP: { color: '#C9874E', thickness: 2, icon: '🔁', dash: [2, 4] },
        HIGHLIGHTED: { color: '#CBA96A', thickness: 5, icon: '➤', dash: [] }
    },

    // Color Palette
    COLORS: {
        GRID: '#1A1F2B',
        BACKGROUND: '#0C0E13',
        TEXT: '#ECEAE3',
        ROLE: {
            'Orchestrator (fan-out)': '#C9874E',
            'Controller (fan-in)':   '#74B58C',
            'Hub (high connectivity)': '#5AA9DE',
            'Leaf node':         '#767D8C',
            'Standard component': '#ECEAE3'
        }
    },

    // Special Visual States
    SPECIAL: {
        VIRTUAL_DEBUG: { border: '#5AA9DE', glow: 'rgba(131, 165, 152, 0.5)' },
        BOTTLENECK: { border: '#DD5E54' },
        ARCH_VIOLATION: { border: '#CBA96A', glow: 'rgba(250, 189, 47, 0.4)' },
        HIGHLIGHTED: { border: '#CBA96A', color: '#CBA96A' },
        NECROSIS_GRADIENT: {
            start: '#000000',
            mid: 'rgba(138, 43, 226, 0.4)',
            end: 'rgba(251, 73, 52, 0)'
        }
    },

    // Animation & Flow Dynamics
    ANIMATION: {
        EDGE_FLOW_SPEED: 0.5,
        DASH_OFFSET_MULTIPLIER: 2.5,
        TRANSITION_DURATION: 3000,
        JITTER_SPEED: 180,
        SCAN_SPEED: 120
    },

    // Glow & Shadow Dynamics
    GLOW: {
        PULSE_SPEED: 250, // ms for one half-cycle
        BASE_BLUR: 12,
        PULSE_RANGE: 6,
        INTENSITY: 1.0,
        DTR_MULTIPLIER: 1.5
    },

    // UI Specific Colors & Layout
    UI: {
        TOOLTIP: { bg: '#171B24', text: '#ECEAE3', border: '#CBA96A' },
        TOAST: { bg: '#12151C', text: '#ECEAE3', success: '#74B58C' },
        PRESSURE: { safe: '#74B58C', warning: '#CBA96A', critical: '#DD5E54' },
        STATS: { header: '#ECEAE3', label: '#AEB4C0', error: '#DD5E54', warning: '#CBA96A', fracture: '#C58FA8' },
        FPS: { high: '#74B58C', mid: '#CBA96A', low: '#DD5E54', webgl: '#5AA9DE', cache: '#C58FA8' },
        MENU: { bg: '#171B24', text: '#ECEAE3', hover: '#272D3A', border: '#CBA96A' },
        ICON_PLACEMENT: { x: 8, y: 8 }
    },

    // Node Detail Styles (Zoom > 1.5)
    DETAILS: {
        DIVIDER: '#272D3A',
        LABEL: '#ECEAE3',
        VALUE: '#CBA96A'
    },

    // Color Palette (Master Tokens)
    COLORS: {
        BACKGROUND: '#171B24',
        BG_DARK: '#12151C',
        BG_MEDIUM: '#272D3A',
        BORDER: '#AEB4C0',
        TEXT: '#ECEAE3',
        TEXT_MUTED: '#767D8C',
        HIGHLIGHT: '#CBA96A',
        SUCCESS: '#74B58C',
        ERROR: '#DD5E54',
        WARNING: '#CBA96A',
        INFO: '#5AA9DE',
        GRID: '#1A1F2B',
        ROLE: {
            'Logic': '#5AA9DE',
            'Data': '#CBA96A',
            'External': '#C9874E',
            'Service': '#74B58C',
            'Leaf node': '#767D8C'
        }
    },

    // Validation Status Colors
    VALIDATION: {
        VALID: '#74B58C',
        WARNING: '#CBA96A',
        ERROR: '#DD5E54',
        AI: '#5AA9DE'
    },

    // Shader Normalized Colors (0.0 - 1.0)
    SHADERS: {
        SELECTION: [0.98, 0.74, 0.18, 1.0], // #CBA96A
        DTR_GLOW: [0.54, 0.17, 0.89, 1.0]   // #9B8CE0
    },

    // Semantic Mapping Helper
    getNodeIcon: (type, fileName = '') => {
        const safeType = (type || '').toLowerCase();
        const fn = fileName.toLowerCase();

        if (safeType === 'external') {
            if (fn.includes('api')) return SYNAPSE_THEME.ICONS.external;
            if (fn.includes('db') || fn.includes('sql')) return '⊟';
            return '◌';
        }

        if (fn.includes('atomic') || fn.includes('core') || fn.includes('entry') || (safeType === 'logic' && fn.includes('main'))) return SYNAPSE_THEME.STATUS.APPROVAL.icon; // ⚡ Atomic Logic
        if (fn.endsWith('.md') || fn.endsWith('.txt')) return SYNAPSE_THEME.ICONS.doc;
        if (fn.includes('.test.') || fn.includes('_test')) return SYNAPSE_THEME.ICONS.test;
        if (fn.includes('router') || fn.includes('controller')) return SYNAPSE_THEME.ICONS.gate;
        if (fn.includes('service') || fn.includes('provider')) return SYNAPSE_THEME.ICONS.service;
        if (fn.includes('engine') || fn.includes('processor') || fn.includes('renderer')) return SYNAPSE_THEME.ICONS.processor;
        if (fn.includes('schema') || fn.includes('model') || fn.includes('table')) return SYNAPSE_THEME.ICONS.data;
        
        return SYNAPSE_THEME.ICONS[safeType] || SYNAPSE_THEME.ICONS.source;
    },

    getFullNodeStyle: (node, stats = null) => {
        const theme = SYNAPSE_THEME;
        const type = node.type || 'source';
        const isDTR = !!node.isDeterministicFracture || (node.intelligence && node.intelligence.dtr >= 0.7);
        const fileName = node.data?.file || '';
        
        // 1. Initial Defaults
        let style = {
            bgColor: node.data?.color || theme.COLORS.BACKGROUND,
            borderColor: theme.COLORS.BORDER,
            lineWidth: 2,
            icon: theme.getNodeIcon(type, fileName),
            shape: theme.getNodeShape(type, fileName, isDTR),
            opacity: node.visual?.opacity || 0.98,
            glow: false,
            statusType: 0.0, // Normal (Used by WebGL)
            typeLabel: type
        };

        // 2. Type-specific Base
        const typeStyleKey = type.toUpperCase();
        if (theme.TYPES[typeStyleKey]) {
            const ts = theme.TYPES[typeStyleKey];
            if (ts.color) style.bgColor = node.data?.color || ts.color;
            if (ts.border) style.borderColor = ts.border;
            if (ts.lineWidth) style.lineWidth = ts.lineWidth;
            if (ts.icon) style.icon = ts.icon;
            if (type === 'external') style.statusType = 6.0;
        }

        // 3. Role-based Overlays (Primary Identity)
        if (stats && stats.primaryRole) {
            const roleColor = theme.COLORS.ROLE[stats.primaryRole];
            if (roleColor) {
                style.borderColor = roleColor;
                if (stats.primaryRole !== 'Leaf node') {
                    style.glow = true;
                    style.lineWidth = 3.5;
                }
            }
        }

        // 4. Status-based Overrides (Highest Priority)
        if (node.status === 'active') {
            style.borderColor = theme.STATUS.ACTIVE.border || theme.STATUS.ACTIVE.color;
            style.opacity = 1.0;
            style.statusType = 1.0;
        } else if (node.status === 'ghost') {
            style.borderColor = theme.STATUS.GHOST.border;
            style.opacity = 0.6;
            style.statusType = 2.0;
        } else if (node.status === 'deleted') {
            style.borderColor = theme.STATUS.DELETED.border;
            style.bgColor = theme.STATUS.DELETED.color + '66';
            style.opacity = theme.STATUS.DELETED.opacity || 0.3;
            style.statusType = 3.0;
        } else if (node.status === 'warning' || node.isError) {
            style.borderColor = theme.STATUS.WARNING.border;
            style.glow = true;
            style.statusType = 4.0;
        } else if (node.status === 'error_necrosis' || node.status === 'error_tombstone') {
            const ns = theme.STATUS.NECROSIS;
            style.borderColor = ns.border;
            style.bgColor = ns.color;
            style.statusType = 5.0;
        }

        // 5. Special Logic Overrides
        const label = (node.data?.label || '').toLowerCase();
        if (label.startsWith('print:') || label.includes('console.log')) {
            style.icon = '🖨️';
        }

        return style;
    },

    getEdgeStyle: (type) => {
        const theme = SYNAPSE_THEME;
        const mapping = {
            'dependency': theme.EDGES.DEPENDENCY,
            'include': theme.EDGES.REFERENCE, // [v0.3.22.3] Spec Alignment: Soft inclusion is a reference
            'call': { ...theme.EDGES.EVENT, icon: theme.ICONS.signal }, // 📡
            'data_flow': theme.EDGES.DATA_FLOW,
            'reference': theme.EDGES.REFERENCE, // 📝 (Dashed, Gray)
            'event': theme.EDGES.EVENT,
            'conditional': theme.EDGES.CONDITIONAL,
            'api_call': theme.EDGES.API_CALL,
            'db_query': theme.EDGES.DB_QUERY,
            'loop_back': theme.EDGES.LOOP,
            'loop': theme.EDGES.LOOP,
            'broken_fracture': { color: theme.STATUS.ERROR.color, thickness: 3, dash: [2, 2], icon: theme.ICONS.fracture }
        };
        
        const style = mapping[type] || theme.EDGES.DEPENDENCY;
        return {
            color: style.color || '#ECEAE3',
            thickness: style.thickness || 2,
            dash: style.dash || [],
            icon: style.icon || '➤'
        };
    },

    getEdgeIcon: (type) => {
        return SYNAPSE_THEME.getEdgeStyle(type).icon;
    },

    getNodeShape: (type, fileName = '', isDTR = false) => {
        const fn = fileName.toLowerCase();
        const safeType = (type || '').toLowerCase();
        const isDecision = fn.includes('valid_') || fn.includes('validator') || 
                           fn.includes('checker') || fn.includes('router') || 
                           fn.startsWith('is_') || safeType === 'gate' || safeType === 'decision';
        
        // [v0.3.22.9] Simplicity First: No more forced parallelograms for external
        if (isDecision) return 'diamond';
        if (fn.includes('loop') || fn.includes('iter')) return 'hexagon';
        if (fn.startsWith('print:') || fn.includes('console.log')) return 'parallelogram';
        
        return 'box';
    },

    getEdgeBadgeStyle: (edge) => {
        const theme = SYNAPSE_THEME;
        const confirmStatus = edge.confirmStatus || (edge.status === 'pending' || edge.status === 'pending_confirm' ? 'pending_confirm' : (edge.status === 'confirmed' ? 'confirmed' : ''));
        const isPending = confirmStatus === 'pending_confirm' || edge.status === 'pending';
        
        // [v0.3.22] Multi-Icon Convergence: No limit on displayed icons
        const style = theme.getEdgeStyle(edge.type);
        const typeIcon = style.icon;
        const statusIcon = isPending ? theme.STATUS.PROPOSED.icon : theme.STATUS.ACTIVE.icon;
        
        const validation = window.engine?.edgeValidationCache?.get(edge.id);
        const aiIcon = (validation && validation.isAi) ? theme.STATUS.AI.icon : '';
        const hazardIcon = (validation && !validation.valid) ? theme.STATUS.ERROR.icon : '';
        
        // [v0.3.22.8] Unified Informational Stack: [Type] [AI] [Status] [Hazard]
        // Directional arrow is handled by the line renderer, not the badge capsule.
        const icons = [typeIcon, aiIcon, statusIcon, hazardIcon].filter(i => i !== '').join(' ');
        
        return {
            text: icons,
            bgColor: isPending ? 'rgba(40,40,40,0.95)' : theme.COLORS.BACKGROUND + 'B3',
            borderColor: isPending ? theme.STATUS.WARNING.border : theme.STATUS.ACTIVE.color,
            textColor: theme.COLORS.TEXT,
            isPending
        };
    },

    getValidationIcon: (status) => {
        const theme = SYNAPSE_THEME;
        if (status === 'error' || status === 'invalid') return theme.STATUS.ERROR.icon;
        if (status === 'warning') return theme.STATUS.WARNING.icon;
        if (status === 'ai') return theme.STATUS.AI.icon;
        return '';
    }
};

// [v0.3.22] Global Export for Webview
window.SYNAPSE_THEME = SYNAPSE_THEME;

// [v0.3.22] Freeze theme to prevent "Liars" (Hardcode overrides)
Object.freeze(SYNAPSE_THEME);
Object.freeze(SYNAPSE_THEME.ZOOM);
Object.freeze(SYNAPSE_THEME.ICONS);
Object.freeze(SYNAPSE_THEME.STATUS);
Object.freeze(SYNAPSE_THEME.TYPES);
Object.freeze(SYNAPSE_THEME.SPECIAL);
Object.freeze(SYNAPSE_THEME.DETAILS);
Object.freeze(SYNAPSE_THEME.FLOW);
Object.freeze(SYNAPSE_THEME.EDGES);
Object.freeze(SYNAPSE_THEME.COLORS);
Object.freeze(SYNAPSE_THEME.UI);
Object.freeze(SYNAPSE_THEME.VALIDATION);
Object.freeze(SYNAPSE_THEME.SHADERS);

console.log('[SYNAPSE] Theme Engine v0.3.22 Locked & Loaded');
