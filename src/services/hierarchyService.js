function processHierarchy(entries) {
    const invalidEntries = [];
    const duplicateEdges = [];
    const validEdges = [];

    for (const entry of entries) {
        if (typeof entry !== 'string') {
            invalidEntries.push(entry);
            continue;
        }
        const trimmed = entry.trim();

        if (trimmed === '') {
            invalidEntries.push(entry);
            continue;
        }

        const match = trimmed.match(/^([A-Z])->([A-Z])$/);
        if (!match) {
            invalidEntries.push(entry);
            continue;
        }

        const parent = match[1];
        const child = match[2];

        if (parent === child) {
            invalidEntries.push(entry);
            continue;
        }

        validEdges.push({ parent, child, original: entry });
    }

    const edgeSet = new Set();
    const childToParent = new Map();
    const finalEdges = [];

    for (const edge of validEdges) {
        const key = `${edge.parent}->${edge.child}`;
        if (edgeSet.has(key)) {
            duplicateEdges.push(edge.original);
            continue;
        }
        edgeSet.add(key);

        if (childToParent.has(edge.child)) {
            continue;
        }
        childToParent.set(edge.child, edge.parent);
        finalEdges.push(edge);
    }

    const adj = new Map();
    const allNodes = new Set();

    for (const edge of finalEdges) {
        if (!adj.has(edge.parent)) adj.set(edge.parent, []);
        adj.get(edge.parent).push(edge.child);
        allNodes.add(edge.parent);
        allNodes.add(edge.child);
    }

    const undirectedAdj = new Map();
    for (const node of allNodes) undirectedAdj.set(node, []);
    for (const edge of finalEdges) {
        undirectedAdj.get(edge.parent).push(edge.child);
        undirectedAdj.get(edge.child).push(edge.parent);
    }

    const visited = new Set();
    const groups = [];

    for (const node of allNodes) {
        if (!visited.has(node)) {
            const group = new Set();
            const stack = [node];
            visited.add(node);
            while (stack.length > 0) {
                const current = stack.pop();
                group.add(current);
                for (const neighbor of (undirectedAdj.get(current) || [])) {
                    if (!visited.has(neighbor)) {
                        visited.add(neighbor);
                        stack.push(neighbor);
                    }
                }
            }
            groups.push(group);
        }
    }

    const childrenOf = new Map();
    for (const node of allNodes) childrenOf.set(node, []);
    for (const edge of finalEdges) {
        childrenOf.get(edge.parent).push(edge.child);
    }

    const groupOrder = [];
    const groupVisited = new Set();
    for (const edge of finalEdges) {
        for (const node of [edge.parent, edge.child]) {
            if (!groupVisited.has(node)) {
                const idx = groups.findIndex(g => g.has(node));
                if (idx !== -1 && !groupOrder.includes(idx)) {
                    groupOrder.push(idx);
                    for (const n of groups[idx]) groupVisited.add(n);
                }
            }
        }
    }
    for (let i = 0; i < groups.length; i++) {
        if (!groupOrder.includes(i)) groupOrder.push(i);
    }

    const hierarchies = [];

    function hasCycleInGroup(group, groupAdj) {
        const WHITE = 0, GRAY = 1, BLACK = 2;
        const color = new Map();
        for (const node of group) color.set(node, WHITE);

        function dfs(node) {
            color.set(node, GRAY);
            for (const neighbor of (groupAdj.get(node) || [])) {
                if (color.get(neighbor) === GRAY) return true;
                if (color.get(neighbor) === WHITE && dfs(neighbor)) return true;
            }
            color.set(node, BLACK);
            return false;
        }

        for (const node of group) {
            if (color.get(node) === WHITE) {
                if (dfs(node)) return true;
            }
        }
        return false;
    }

    function findRoots(group) {
        const roots = [];
        for (const node of group) {
            if (!childToParent.has(node)) {
                roots.push(node);
            }
        }
        return roots;
    }

    function buildTree(root, adjMap) {
        const tree = {};
        const children = adjMap.get(root) || [];
        for (const child of children) {
            tree[child] = buildTree(child, adjMap);
        }
        return tree;
    }

    function calculateDepth(tree) {
        if (!tree || Object.keys(tree).length === 0) return 1;
        let maxChildDepth = 0;
        for (const key of Object.keys(tree)) {
            const childDepth = calculateDepth(tree[key]);
            if (childDepth > maxChildDepth) maxChildDepth = childDepth;
        }
        return 1 + maxChildDepth;
    }

    for (const idx of groupOrder) {
        const group = groups[idx];
        const groupAdj = new Map();
        for (const node of group) {
            groupAdj.set(node, childrenOf.get(node) || []);
        }

        const cycle = hasCycleInGroup(group, groupAdj);

        if (cycle) {
            const roots = findRoots(group);
            let root;
            if (roots.length > 0) {
                root = roots.sort()[0];
            } else {
                root = [...group].sort()[0];
            }

            hierarchies.push({
                root,
                tree: {},
                has_cycle: true
            });
        } else {
            const roots = findRoots(group);
            const root = roots.sort()[0];
            const tree = {};
            tree[root] = buildTree(root, childrenOf);
            const depth = calculateDepth(tree[root]);

            hierarchies.push({
                root,
                tree: tree[root],
                depth
            });
        }
    }

    const trees = hierarchies.filter(h => !h.has_cycle);
    const cycles = hierarchies.filter(h => h.has_cycle);

    let largestTreeRoot = '';
    let maxDepth = 0;
    for (const t of trees) {
        if (t.depth > maxDepth || (t.depth === maxDepth && t.root < largestTreeRoot)) {
            maxDepth = t.depth;
            largestTreeRoot = t.root;
        }
    }

    return {
        hierarchies,
        invalid_entries: invalidEntries,
        duplicate_edges: duplicateEdges,
        summary: {
            total_trees: trees.length,
            total_cycles: cycles.length,
            largest_tree_root: largestTreeRoot
        }
    };
}

module.exports = { processHierarchy };
