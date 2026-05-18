// ============================================
//  TREE TRAVERSAL ALGORITHMS
//  Each function returns: { frames, liveTime }
//  frame = { activeId, visitedIds: [...], result: [...] }
// ============================================

class TreeNode {
    constructor(val) {
        this.val   = val;
        this.left  = null;
        this.right = null;
        this.id    = `n_${val}`;
    }
}

function insertBST(root, val) {
    if (!root) return new TreeNode(val);
    if (val < root.val)      root.left  = insertBST(root.left,  val);
    else if (val > root.val) root.right = insertBST(root.right, val);
    return root;
}

export function buildBST(values) {
    let root = null;
    for (const v of values) root = insertBST(root, v);
    return root;
}

export function computePositions(node, depth = 0, left = 0, right = 1, out = {}) {
    if (!node) return out;
    out[node.id] = { x: (left + right) / 2, y: depth, val: node.val };
    computePositions(node.left,  depth + 1, left,           (left + right) / 2, out);
    computePositions(node.right, depth + 1, (left + right) / 2, right,          out);
    return out;
}

export function getEdges(node, out = []) {
    if (!node) return out;
    if (node.left)  { out.push({ from: node.id, to: node.left.id  }); getEdges(node.left,  out); }
    if (node.right) { out.push({ from: node.id, to: node.right.id }); getEdges(node.right, out); }
    return out;
}

// ── INORDER  (Left → Root → Right) ─────────────────────────────
export function inorderTraversal(root) {
    const frames = [], result = [], visited = [];
    const start = performance.now();
    function dfs(node) {
        if (!node) return;
        dfs(node.left);
        result.push(node.val);
        visited.push(node.id);
        frames.push({ activeId: node.id, visitedIds: [...visited], result: [...result] });
        dfs(node.right);
    }
    dfs(root);
    return { frames, liveTime: (performance.now() - start).toFixed(4) };
}

// ── PREORDER  (Root → Left → Right) ────────────────────────────
export function preorderTraversal(root) {
    const frames = [], result = [], visited = [];
    const start = performance.now();
    function dfs(node) {
        if (!node) return;
        result.push(node.val);
        visited.push(node.id);
        frames.push({ activeId: node.id, visitedIds: [...visited], result: [...result] });
        dfs(node.left);
        dfs(node.right);
    }
    dfs(root);
    return { frames, liveTime: (performance.now() - start).toFixed(4) };
}

// ── POSTORDER  (Left → Right → Root) ───────────────────────────
export function postorderTraversal(root) {
    const frames = [], result = [], visited = [];
    const start = performance.now();
    function dfs(node) {
        if (!node) return;
        dfs(node.left);
        dfs(node.right);
        result.push(node.val);
        visited.push(node.id);
        frames.push({ activeId: node.id, visitedIds: [...visited], result: [...result] });
    }
    dfs(root);
    return { frames, liveTime: (performance.now() - start).toFixed(4) };
}

// ── DFS  (Iterative Stack — Preorder style) ─────────────────────
// Explicit stack use karta hai, Root → Right → Left push order
// Result: Root se start, depth-first
export function dfsTraversal(root) {
    const frames = [], result = [], visited = [];
    const start = performance.now();

    if (!root) return { frames, liveTime: '0.0000' };

    const stack = [root];

    while (stack.length > 0) {
        const node = stack.pop();           // LIFO — stack se top uthao
        result.push(node.val);
        visited.push(node.id);
        frames.push({ activeId: node.id, visitedIds: [...visited], result: [...result] });

        // Right pehle push karo taaki Left pehle process ho (LIFO)
        if (node.right) stack.push(node.right);
        if (node.left)  stack.push(node.left);
    }

    return { frames, liveTime: (performance.now() - start).toFixed(4) };
}

// ── BFS  (Level-order — Queue) ──────────────────────────────────
// Queue use karta hai, level by level visit
export function bfsTraversal(root) {
    const frames = [], result = [], visited = [];
    const start = performance.now();

    if (!root) return { frames, liveTime: '0.0000' };

    const queue = [root];

    while (queue.length > 0) {
        const node = queue.shift();         // FIFO — queue se front uthao
        result.push(node.val);
        visited.push(node.id);
        frames.push({ activeId: node.id, visitedIds: [...visited], result: [...result] });

        if (node.left)  queue.push(node.left);
        if (node.right) queue.push(node.right);
    }

    return { frames, liveTime: (performance.now() - start).toFixed(4) };
}