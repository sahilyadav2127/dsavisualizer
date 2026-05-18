// =============================================================
//  Visualizer.jsx
//  Main DSA Visualizer page — sorting, searching, tree & graph
//  Sections:
//    1. Imports
//    2. Static config (complexity, pseudocode)
//    3. Constants & helpers
//    4. TreeSVG component
//    5. Main Visualizer component
//       a. State
//       b. Pause / Stop / Sleep logic
//       c. Array helpers
//       d. Tree helpers
//       e. Algo runner — tree
//       f. Algo runner — sort / search
//       g. Bar helper functions
//       h. Render
// =============================================================


// -------------------------------------------------------------
//  1. Imports
// -------------------------------------------------------------
import React, { useState, useEffect, useRef } from 'react';

import { bubbleSort, selectionSort, quickSort, insertionSort } from '../utils/sortingAlgos';
import { linearSearch, binarySearch }                          from '../utils/searchingAlgos';
import {
    buildBST, computePositions, getEdges,
    inorderTraversal, preorderTraversal, postorderTraversal,
    dfsTraversal, bfsTraversal,
} from '../utils/treeTraversalAlgos';

import '../styles/Visualizer.css';


// -------------------------------------------------------------
//  2. Static config
// -------------------------------------------------------------
const ALGO_CONFIG = {
    'Bubble Sort':    { best: 'O(n)',       avg: 'O(n²)',       worst: 'O(n²)',    space: 'O(1)'     },
    'Selection Sort': { best: 'O(n²)',      avg: 'O(n²)',       worst: 'O(n²)',    space: 'O(1)'     },
    'Quick Sort':     { best: 'O(n log n)', avg: 'O(n log n)',  worst: 'O(n²)',    space: 'O(log n)' },
    'Insertion Sort': { best: 'O(n)',       avg: 'O(n²)',       worst: 'O(n²)',    space: 'O(1)'     },
    'Linear Search':  { best: 'O(1)',       avg: 'O(n)',        worst: 'O(n)',     space: 'O(1)'     },
    'Binary Search':  { best: 'O(1)',       avg: 'O(log n)',    worst: 'O(log n)', space: 'O(1)'     },
    'Inorder':        { best: 'O(n)',       avg: 'O(n)',        worst: 'O(n)',     space: 'O(h)'     },
    'Preorder':       { best: 'O(n)',       avg: 'O(n)',        worst: 'O(n)',     space: 'O(h)'     },
    'Postorder':      { best: 'O(n)',       avg: 'O(n)',        worst: 'O(n)',     space: 'O(h)'     },
    'DFS':            { best: 'O(n)',       avg: 'O(n)',        worst: 'O(n)',     space: 'O(h)'     },
    'BFS':            { best: 'O(n)',       avg: 'O(n)',        worst: 'O(n)',     space: 'O(n)'     },
};

const PSEUDOCODE = {
    'Bubble Sort': `for i from 0 to n-1:
  for j from 0 to n-i-1:
    if arr[j] > arr[j+1]:
      swap(arr[j], arr[j+1])`,

    'Selection Sort': `for i from 0 to n-1:
  min = i
  for j from i+1 to n:
    if arr[j] < arr[min]: min = j
  swap(arr[i], arr[min])`,

    'Quick Sort': `quickSort(arr, low, high):
  if low < high:
    pi = partition(arr, low, high)
    quickSort(arr, low, pi - 1)
    quickSort(arr, pi + 1, high)

partition: pivot = arr[high], i = low - 1
  for j: if arr[j] <= pivot → i++, swap
  swap(arr[i+1], arr[high])`,

    'Insertion Sort': `for i from 1 to n-1:
  j = i
  while j > 0 and arr[j] < arr[j-1]:
    swap(arr[j], arr[j-1])
    j--`,

    'Linear Search': `for i from 0 to n-1:
  if arr[i] == target:
    return i
return -1`,

    'Binary Search': `low = 0, high = n - 1
while low <= high:
  mid = (low + high) / 2
  if arr[mid] == target : return mid
  elif arr[mid] < target: low  = mid + 1
  else                  : high = mid - 1`,

    'Inorder': `inorder(node):
  if node == null: return
  inorder(node.left)
  visit(node)           ← ROOT
  inorder(node.right)

Order: Left → Root → Right`,

    'Preorder': `preorder(node):
  if node == null: return
  visit(node)           ← ROOT
  preorder(node.left)
  preorder(node.right)

Order: Root → Left → Right`,

    'Postorder': `postorder(node):
  if node == null: return
  postorder(node.left)
  postorder(node.right)
  visit(node)           ← ROOT

Order: Left → Right → Root`,

    'DFS': `stack = [root]
while stack not empty:
  node = stack.pop()    ← LIFO
  visit(node)
  push right first, then left
  (so left is processed first)

Uses: Stack | Goes Deep First`,

    'BFS': `queue = [root]
while queue not empty:
  node = queue.shift()  ← FIFO
  visit(node)
  enqueue left, then right

Uses: Queue | Level by Level`,
};


// -------------------------------------------------------------
//  3. Constants & helpers
// -------------------------------------------------------------
const DEFAULT_TREE_VALS = [50, 30, 70, 20, 40, 60, 80, 10, 35];

const TREE_ALGOS = ['Inorder', 'Preorder', 'Postorder', 'DFS', 'BFS'];

const DEFAULT_STATS = {
    comparisons: 0,
    swaps:       0,
    liveTime:    '—',
    liveSpace:   '—',
    ...ALGO_CONFIG['Bubble Sort'],
};

// Basic sleep — used inside sleepP internally
const sleep = (ms) => new Promise(r => setTimeout(r, ms));


// -------------------------------------------------------------
//  4. TreeSVG — renders the BST as an SVG
//     - cyan theme for DFS / tree traversals
//     - purple theme for BFS
// -------------------------------------------------------------
function TreeSVG({ positions, edges, activeId, visitedIds, allDone, isBFS }) {
    const W = 660;
    const H = 290;

    // Convert 0–1 normalised coords to SVG pixel coords
    const toSVG = (x, y) => ({
        sx: x * W,
        sy: 36 + y * 72,
    });

    // Pick colours based on BFS vs others
    const accentColor   = isBFS ? '#a855f7'                  : 'var(--accent-cyan)';
    const visitedFill   = isBFS ? 'rgba(168,85,247,0.15)'    : 'rgba(0,242,254,0.12)';
    const visitedStroke = isBFS ? 'rgba(168,85,247,0.6)'     : 'rgba(0,242,254,0.55)';
    const edgeLitColor  = isBFS ? 'rgba(168,85,247,0.6)'     : 'rgba(0,242,254,0.5)';

    return (
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} className="tree-svg">

            {/* Edges */}
            {edges.map((e, i) => {
                const from = positions[e.from];
                const to   = positions[e.to];
                if (!from || !to) return null;

                const f   = toSVG(from.x, from.y);
                const t   = toSVG(to.x,   to.y);
                const lit = visitedIds.includes(e.to);

                return (
                    <line
                        key={i}
                        x1={f.sx} y1={f.sy}
                        x2={t.sx} y2={t.sy}
                        stroke={lit ? edgeLitColor : 'rgba(255,255,255,0.1)'}
                        strokeWidth={lit ? 2.5 : 1.8}
                        style={{ transition: 'stroke 0.3s' }}
                    />
                );
            })}

            {/* Nodes */}
            {Object.entries(positions).map(([id, pos]) => {
                const { sx, sy } = toSVG(pos.x, pos.y);

                // Determine node colours based on state
                let fill      = 'var(--bg-card)';
                let stroke    = 'var(--border-color)';
                let strokeW   = 2;
                let textColor = '#fff';

                if (id === activeId) {
                    fill      = accentColor;
                    stroke    = '#fff';
                    strokeW   = 2.5;
                    textColor = '#000';
                } else if (allDone && visitedIds.includes(id)) {
                    fill   = 'rgba(0,255,136,0.18)';
                    stroke = 'var(--success)';
                } else if (visitedIds.includes(id)) {
                    fill   = visitedFill;
                    stroke = visitedStroke;
                }

                return (
                    <g
                        key={id}
                        style={{
                            filter:     id === activeId ? `drop-shadow(0 0 8px ${accentColor})` : 'none',
                            transition: 'filter 0.25s',
                        }}
                    >
                        <circle
                            cx={sx} cy={sy} r={20}
                            fill={fill} stroke={stroke} strokeWidth={strokeW}
                            style={{ transition: 'fill 0.25s, stroke 0.25s' }}
                        />
                        <text
                            x={sx} y={sy + 5}
                            textAnchor="middle"
                            fill={textColor}
                            fontSize="12"
                            fontWeight="700"
                            fontFamily="Inter, monospace"
                            style={{ pointerEvents: 'none', userSelect: 'none', transition: 'fill 0.25s' }}
                        >
                            {pos.val}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}


// -------------------------------------------------------------
//  5. Main Visualizer Component
// -------------------------------------------------------------
const Visualizer = () => {

    // ── a. State ────────────────────────────────────────────

    // Array / sorting / searching state
    const [array,       setArray]       = useState([]);
    const [isSorting,   setIsSorting]   = useState(false);
    const [isPaused,    setIsPaused]    = useState(false);
    const [speed,       setSpeed]       = useState(25);
    const [activeIdx,   setActiveIdx]   = useState([]);
    const [foundIdx,    setFoundIdx]    = useState(null);
    const [searchRange, setSearchRange] = useState(null);
    const [midIdx,      setMidIdx]      = useState(null);

    // UI state
    const [selectedAlgo, setSelectedAlgo] = useState('Bubble Sort');
    const [targetVal,    setTargetVal]    = useState(100);
    const [statusMsg,    setStatusMsg]    = useState('');
    const [statusType,   setStatusType]   = useState('info');
    const [stats,        setStats]        = useState(DEFAULT_STATS);

    // Tree state
    const [treeRoot,    setTreeRoot]    = useState(null);
    const [treePos,     setTreePos]     = useState({});
    const [treeEdges,   setTreeEdges]   = useState([]);
    const [treeActive,  setTreeActive]  = useState(null);
    const [treeVisited, setTreeVisited] = useState([]);
    const [treeDone,    setTreeDone]    = useState(false);
    const [treeResult,  setTreeResult]  = useState([]);

    // Refs for pause/stop (don't cause re-renders)
    const pauseRef = useRef(false);
    const stopRef  = useRef(false);

    // Derived flags
    const isTree   = TREE_ALGOS.includes(selectedAlgo);
    const isSearch = selectedAlgo.includes('Search');
    const isBinary = selectedAlgo === 'Binary Search';


    // ── b. Pause / Stop / Sleep ──────────────────────────────

    // Interruptible sleep — checks stop & pause every 16ms
    const sleepP = async (ms) => {
        const deadline = Date.now() + ms;
        while (Date.now() < deadline) {
            if (stopRef.current) return;
            while (pauseRef.current) {
                if (stopRef.current) return;
                await sleep(50);
            }
            await sleep(16);
        }
    };

    const handlePauseResume = () => {
        if (!isSorting) return;
        const nowPaused = !pauseRef.current;
        pauseRef.current = nowPaused;
        setIsPaused(nowPaused);
        if (nowPaused) {
            setStatusType('info');
            setStatusMsg(prev => prev + ' ⏸ Paused');
        } else {
            setStatusMsg(prev => prev.replace(' ⏸ Paused', ''));
        }
    };

    const handleStop = () => {
        stopRef.current  = true;
        pauseRef.current = false;
        setIsSorting(false);
        setIsPaused(false);
        setActiveIdx([]);
        setSearchRange(null);
        setMidIdx(null);
        setTreeActive(null);
        setStatusType('info');
        setStatusMsg('⏹ Stopped.');
    };


    // ── c. Array helpers ─────────────────────────────────────

    const resetArray = () => {
        if (isSorting) return;
        stopRef.current  = false;
        pauseRef.current = false;
        setIsPaused(false);
        const a = Array.from({ length: 15 }, () => Math.floor(Math.random() * 250) + 10);
        setArray(a);
        setFoundIdx(null);
        setActiveIdx([]);
        setSearchRange(null);
        setMidIdx(null);
        setStatusMsg('');
        setStats(p => ({ ...p, comparisons: 0, swaps: 0, liveTime: '—', liveSpace: '—' }));
    };


    // ── d. Tree helpers ──────────────────────────────────────

    const initTree = (vals) => {
        stopRef.current  = false;
        pauseRef.current = false;
        setIsPaused(false);
        const root = buildBST(vals);
        setTreeRoot(root);
        setTreePos(computePositions(root));
        setTreeEdges(getEdges(root));
        setTreeActive(null);
        setTreeVisited([]);
        setTreeDone(false);
        setTreeResult([]);
        setStatusMsg('');
        setStats(p => ({ ...p, comparisons: 0, swaps: 0, liveTime: '—', liveSpace: '—' }));
    };

    const randomTree = () => {
        if (isSorting) return;
        const vals = new Set();
        while (vals.size < 9) vals.add(Math.floor(Math.random() * 90) + 10);
        initTree([...vals]);
    };

    // Build default tree and array on first load
    useEffect(() => {
        resetArray();
        initTree(DEFAULT_TREE_VALS);
    }, []);

    // Switch algorithm — reset visuals, update complexity info
    const handleAlgoChange = (algo) => {
        if (isSorting) return;
        setSelectedAlgo(algo);
        setFoundIdx(null);
        setActiveIdx([]);
        setSearchRange(null);
        setMidIdx(null);
        setStatusMsg('');
        setStats(p => ({ ...p, ...ALGO_CONFIG[algo], comparisons: 0, swaps: 0, liveTime: '—', liveSpace: '—' }));
        if (TREE_ALGOS.includes(algo)) {
            setTreeActive(null);
            setTreeVisited([]);
            setTreeDone(false);
            setTreeResult([]);
        }
    };


    // ── e. Algo runner — tree traversals ─────────────────────

    const runTree = async () => {
        if (!treeRoot || isSorting) return;

        stopRef.current  = false;
        pauseRef.current = false;
        setIsPaused(false);
        setIsSorting(true);
        setTreeActive(null);
        setTreeVisited([]);
        setTreeDone(false);
        setTreeResult([]);
        setStatusMsg('');
        setStats(p => ({ ...p, comparisons: 0, liveTime: '—', liveSpace: '—' }));

        // Get frames from the selected traversal
        let res;
        if (selectedAlgo === 'Inorder')   res = inorderTraversal(treeRoot);
        if (selectedAlgo === 'Preorder')  res = preorderTraversal(treeRoot);
        if (selectedAlgo === 'Postorder') res = postorderTraversal(treeRoot);
        if (selectedAlgo === 'DFS')       res = dfsTraversal(treeRoot);
        if (selectedAlgo === 'BFS')       res = bfsTraversal(treeRoot);

        setStats(p => ({ ...p, liveTime: res.liveTime, liveSpace: '0.01' }));
        setStatusType('compare');

        // Animate frame by frame
        for (let i = 0; i < res.frames.length; i++) {
            if (stopRef.current) break;

            const f = res.frames[i];
            setTreeActive(f.activeId);
            setTreeVisited(f.visitedIds);
            setTreeResult(f.result);
            setStats(s => ({ ...s, comparisons: s.comparisons + 1 }));
            setStatusMsg(`🔍 Visiting node: ${f.result[f.result.length - 1]}   (Step ${i + 1} / ${res.frames.length})`);

            await sleepP(Math.max(120, 600 - speed * 5));
        }

        if (!stopRef.current) {
            setTreeActive(null);
            setTreeDone(true);
            setStatusType('found');
            const sequence = res.frames.map(f => f.result[f.result.length - 1]).join(' → ');
            setStatusMsg(`✅ ${selectedAlgo} done!   [ ${sequence} ]`);
        }

        setIsSorting(false);
        setIsPaused(false);
        pauseRef.current = false;
    };


    // ── f. Algo runner — sorting & searching ─────────────────

    const startAlgorithm = async () => {
        if (isTree) { runTree(); return; }

        stopRef.current  = false;
        pauseRef.current = false;
        setIsPaused(false);
        setIsSorting(true);
        setFoundIdx(null);
        setSearchRange(null);
        setMidIdx(null);
        setStatusMsg('');
        setStats(p => ({ ...p, comparisons: 0, swaps: 0, liveTime: '—', liveSpace: '—' }));

        let currentArray = [...array];

        // ── Binary Search ────────────────────────
        if (selectedAlgo === 'Binary Search') {

            // Step 1 — sort visually first
            setStatusType('info');
            setStatusMsg('⏳ Sorting array first...');
            const sortResult = bubbleSort(currentArray);

            for (let i = 0; i < sortResult.animations.length; i++) {
                if (stopRef.current) { setIsSorting(false); setActiveIdx([]); return; }
                const ani = sortResult.animations[i];
                setActiveIdx(ani.indices);
                if (ani.type === 'swap') {
                    setArray(prev => {
                        const a = [...prev];
                        a[ani.indices[0]] = ani.values[0];
                        a[ani.indices[1]] = ani.values[1];
                        currentArray = [...a];
                        return a;
                    });
                }
                await sleepP(18);
            }

            if (stopRef.current) { setIsSorting(false); setActiveIdx([]); return; }

            setActiveIdx([]);
            setStatusType('info');
            setStatusMsg('✅ Array Sorted!  Starting Binary Search in 1.5s...');
            await sleepP(1800);

            if (stopRef.current) { setIsSorting(false); return; }

            // Step 2 — run binary search
            setStatusMsg('');
            const result = binarySearch(currentArray, parseInt(targetVal));
            setStats(p => ({ ...p, liveTime: result.liveTime, liveSpace: result.liveSpace }));

            let found = false;
            for (let i = 0; i < result.animations.length; i++) {
                if (stopRef.current) break;
                const ani   = result.animations[i];
                const delay = Math.max(2000, 1200 - speed * 8);

                if (ani.type === 'range') {
                    setSearchRange({ low: ani.low, high: ani.high });
                    setMidIdx(ani.mid);
                    setStatusType('compare');
                    setStatusMsg(`🔍 Checking MID = index ${ani.mid}  (value: ${currentArray[ani.mid]})   |   Range: [${ani.low} → ${ani.high}]`);
                    setStats(s => ({ ...s, comparisons: s.comparisons + 1 }));
                } else if (ani.type === 'found') {
                    setFoundIdx(ani.index);
                    setMidIdx(null);
                    setSearchRange(null);
                    setStatusType('found');
                    setStatusMsg(`✅ Found!   Target ${targetVal}  at  Index ${ani.index}`);
                    found = true;
                    setIsSorting(false);
                    setIsPaused(false);
                    setActiveIdx([]);
                    return;
                }
                await sleepP(delay);
            }

            if (!found) {
                setStatusType('notfound');
                setStatusMsg(`❌ Not Found — ${targetVal} does not exist in this array`);
                setSearchRange(null);
                setMidIdx(null);
            }
            setIsSorting(false);
            setIsPaused(false);
            setActiveIdx([]);
            return;
        }

        // ── Sorting algorithms ───────────────────
        if (selectedAlgo.includes('Sort')) {
            let result;
            if      (selectedAlgo === 'Bubble Sort')    result = bubbleSort(currentArray);
            else if (selectedAlgo === 'Selection Sort') result = selectionSort(currentArray);
            else if (selectedAlgo === 'Quick Sort')     result = quickSort(currentArray);
            else if (selectedAlgo === 'Insertion Sort') result = insertionSort(currentArray);

            setStats(p => ({ ...p, liveTime: result.liveTime, liveSpace: result.liveSpace }));

            for (let i = 0; i < result.animations.length; i++) {
                if (stopRef.current) break;
                const ani = result.animations[i];
                setActiveIdx(ani.indices);

                if (ani.type === 'compare') {
                    setStatusType('compare');
                    setStatusMsg(`🔄 Comparing  index ${ani.indices[0]}  &  index ${ani.indices[1]}`);
                    setStats(s => ({ ...s, comparisons: s.comparisons + 1 }));
                } else if (ani.type === 'swap') {
                    setStatusType('swap');
                    setStatusMsg(`↕ Swap!   index ${ani.indices[0]}  ↔  index ${ani.indices[1]}`);
                    setStats(s => ({ ...s, swaps: s.swaps + 1 }));
                    setArray(prev => {
                        const a = [...prev];
                        a[ani.indices[0]] = ani.values[0];
                        a[ani.indices[1]] = ani.values[1];
                        return a;
                    });
                }
                await sleepP(1000 - speed * 2);
            }

            if (!stopRef.current) {
                setStatusType('found');
                setStatusMsg('✅ Array Sorted!');
            }
            setIsSorting(false);
            setIsPaused(false);
            setActiveIdx([]);
            return;
        }

        // ── Linear Search ────────────────────────
        if (selectedAlgo === 'Linear Search') {
            const result = linearSearch(currentArray, parseInt(targetVal));
            setStats(p => ({ ...p, liveTime: result.liveTime, liveSpace: result.liveSpace }));

            let found = false;
            for (let i = 0; i < result.animations.length; i++) {
                if (stopRef.current) break;
                const ani = result.animations[i];
                setActiveIdx([ani.index]);
                setStats(s => ({ ...s, comparisons: s.comparisons + 1 }));

                if (ani.type === 'compare') {
                    setStatusType('compare');
                    setStatusMsg(`🔍 Checking  index ${ani.index}  →  value: ${currentArray[ani.index]}`);
                }
                if (ani.type === 'found') {
                    setFoundIdx(ani.index);
                    setStatusType('found');
                    setStatusMsg(`✅ Found!   Target ${targetVal}  at  Index ${ani.index}`);
                    found = true;
                    setIsSorting(false);
                    setIsPaused(false);
                    setActiveIdx([]);
                    return;
                }
                await sleepP(680 - speed * 2);
            }

            if (!found && !stopRef.current) {
                setStatusType('notfound');
                setStatusMsg(`❌ Not Found — ${targetVal} does not exist in this array`);
            }
            setIsSorting(false);
            setIsPaused(false);
            setActiveIdx([]);
        }
    };


    // ── g. Bar helper functions ──────────────────────────────

    const getBinaryClass = (idx) => {
        if (foundIdx === idx)  return 'found';
        if (midIdx   === idx)  return 'mid';
        if (searchRange && (idx < searchRange.low || idx > searchRange.high)) return 'eliminated';
        if (searchRange &&  idx >= searchRange.low && idx <= searchRange.high) return 'in-range';
        return '';
    };

    const getBarClass = (idx) => {
        if (isBinary) {
            const bc = getBinaryClass(idx);
            return `bar${bc ? ' ' + bc : ''}`;
        }
        let cls = 'bar';
        if (activeIdx.includes(idx)) cls += ' active';
        if (foundIdx === idx)        cls += ' found';
        return cls;
    };

    const getValColor = (idx) => {
        if (foundIdx === idx)        return 'var(--success)';
        if (midIdx   === idx)        return '#fbbf24';
        if (activeIdx.includes(idx)) return '#fff';
        return 'var(--text-muted)';
    };


    // ── h. Render ────────────────────────────────────────────
    return (
        <div className="visualizer-container">

            {/* Sidebar — algorithm selector */}
            <aside className="sidebar">

                <div className="sidebar-group">
                    <h3>Sorting</h3>
                    {['Bubble Sort', 'Selection Sort', 'Quick Sort', 'Insertion Sort'].map(algo => (
                        <button
                            key={algo}
                            className={`algo-btn ${selectedAlgo === algo ? 'active' : ''}`}
                            onClick={() => handleAlgoChange(algo)}
                            disabled={isSorting}
                        >
                            {algo}
                        </button>
                    ))}
                </div>

                <div className="sidebar-group">
                    <h3>Searching</h3>
                    {['Linear Search', 'Binary Search'].map(algo => (
                        <button
                            key={algo}
                            className={`algo-btn ${selectedAlgo === algo ? 'active' : ''}`}
                            onClick={() => handleAlgoChange(algo)}
                            disabled={isSorting}
                        >
                            {algo}
                        </button>
                    ))}
                </div>

                <div className="sidebar-group">
                    <h3>Tree Traversal</h3>
                    {['Inorder', 'Preorder', 'Postorder'].map(algo => (
                        <button
                            key={algo}
                            className={`algo-btn ${selectedAlgo === algo ? 'active' : ''}`}
                            onClick={() => handleAlgoChange(algo)}
                            disabled={isSorting}
                        >
                            {algo}
                        </button>
                    ))}
                </div>

                <div className="sidebar-group">
                    <h3>Graph Traversal</h3>
                    {['DFS', 'BFS'].map(algo => (
                        <button
                            key={algo}
                            className={`algo-btn ${selectedAlgo === algo ? 'active' : ''}`}
                            onClick={() => handleAlgoChange(algo)}
                            disabled={isSorting}
                        >
                            {algo === 'DFS' ? 'DFS (Stack)' : 'BFS (Queue)'}
                        </button>
                    ))}
                </div>

            </aside>

            {/* Main content area */}
            <main className="main-viz">

                {/* Top control bar */}
                <div className="viz-card top-ctrl">
                    <div className="algo-info">
                        <h2>{selectedAlgo}</h2>
                        <span>
                            Status:{' '}
                            <b style={{ color: isPaused ? '#fbbf24' : isSorting ? 'var(--accent-cyan)' : '#888' }}>
                                {isPaused ? 'Paused' : isSorting ? 'Processing...' : 'Ready'}
                            </b>
                        </span>
                    </div>

                    <div className="action-bar">

                        {/* Target input — only for search algos */}
                        {isSearch && (
                            <div className="target-input-box">
                                <label>Target:</label>
                                <input
                                    type="number"
                                    value={targetVal}
                                    onChange={e => setTargetVal(e.target.value)}
                                    disabled={isSorting}
                                />
                            </div>
                        )}

                        {/* Speed slider */}
                        <div className="slider-box">
                            <label>Speed: {Math.floor(speed / 10)}x</label>
                            <input
                                type="range" min="1" max="100" value={speed}
                                onChange={e => setSpeed(Number(e.target.value))}
                            />
                        </div>

                        {/* Random button */}
                        {isTree
                            ? <button className="btn-viz sec" onClick={randomTree}  disabled={isSorting && !isPaused}>Random Tree</button>
                            : <button className="btn-viz sec" onClick={resetArray}  disabled={isSorting && !isPaused}>Random</button>
                        }

                        {/* Play / Pause / Resume */}
                        {!isSorting
                            ? (
                                <button className="btn-viz pri" onClick={startAlgorithm}>
                                    {isTree ? '▶ Traverse' : '▶ Play'}
                                </button>
                            ) : (
                                <button className="btn-viz pause-btn" onClick={handlePauseResume}>
                                    {isPaused ? '▶ Resume' : '⏸ Pause'}
                                </button>
                            )
                        }

                        {/* Stop — always visible */}
                        <button className="btn-viz stop-btn" onClick={handleStop} disabled={!isSorting}>
                            ⏹ Stop
                        </button>

                    </div>
                </div>

                {/* Stats row */}
                <div className="stats-row">
                    {isTree ? (
                        <>
                            <div className="stat-card"><h4>Nodes Visited</h4><p>{stats.comparisons}</p></div>
                            <div className="stat-card"><h4>Total Nodes</h4><p>{Object.keys(treePos).length}</p></div>
                            <div className="stat-card"><h4>Traversal</h4><p style={{ fontSize: '14px', paddingTop: '6px' }}>{selectedAlgo}</p></div>
                        </>
                    ) : (
                        <>
                            <div className="stat-card"><h4>Comparisons</h4><p>{stats.comparisons}</p></div>
                            <div className="stat-card"><h4>Swaps</h4><p>{isSearch ? 'N/A' : stats.swaps}</p></div>
                            <div className="stat-card"><h4>Array Size</h4><p>{array.length}</p></div>
                        </>
                    )}
                </div>

                {/* Status banner */}
                {statusMsg && (
                    <div className={`status-banner status-${statusType}`}>
                        {statusMsg}
                    </div>
                )}

                {/* Canvas — tree SVG or bar chart */}
                {isTree ? (
                    <>
                        <div className="viz-card canvas tree-canvas-wrap">
                            <TreeSVG
                                positions={treePos}
                                edges={treeEdges}
                                activeId={treeActive}
                                visitedIds={treeVisited}
                                allDone={treeDone}
                                isBFS={selectedAlgo === 'BFS'}
                            />
                        </div>

                        {/* Traversal sequence chips */}
                        {treeResult.length > 0 && (
                            <div className="viz-card tree-result-bar">
                                <span className="tree-result-label">Sequence</span>
                                <div className="tree-chips">
                                    {treeResult.map((v, i) => (
                                        <React.Fragment key={i}>
                                            <span className={`tree-chip ${i === treeResult.length - 1 && isSorting ? 'tree-chip-cur' : ''}`}>
                                                {v}
                                            </span>
                                            {i < treeResult.length - 1 && (
                                                <span className="tree-chip-arr">→</span>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="viz-card canvas">
                        <div className="bars-wrapper">
                            {array.map((val, idx) => (
                                <div key={idx} className="bar-container">
                                    {isBinary && midIdx === idx && (
                                        <span className="mid-label">▲<br />MID</span>
                                    )}
                                    <span className="bar-val" style={{ color: getValColor(idx) }}>
                                        {val}
                                    </span>
                                    <div className={getBarClass(idx)} style={{ height: `${val}px` }} />
                                    <span className="bar-index">{idx}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Bottom row — pseudocode + complexity */}
                <div className="bottom-row">

                    <div className="viz-card code-box">
                        <h3>Pseudocode</h3>
                        <pre>{PSEUDOCODE[selectedAlgo]}</pre>
                    </div>

                    <div className="viz-card info-box">
                        <h3>Complexity</h3>
                        <div className="comp-item"><span>Best Case</span>  <b>{stats.best}</b></div>
                        <div className="comp-item"><span>Average</span>    <b>{stats.avg}</b></div>
                        <div className="comp-item"><span>Worst Case</span> <b>{stats.worst}</b></div>
                        <div className="comp-item"><span>Space</span>      <b>{stats.space}</b></div>
                        <div className="comp-item live-row" style={{ marginTop: '10px', borderTop: '1px solid #333', paddingTop: '10px' }}>
                            <span style={{ color: 'var(--accent-cyan)' }}>Live Time</span>
                            <b style={{ color: 'var(--accent-cyan)' }}>
                                {stats.liveTime === '—' ? '—' : `${stats.liveTime} ms`}
                            </b>
                        </div>
                        <div className="comp-item live-row">
                            <span style={{ color: '#00ff00' }}>Live Space</span>
                            <b style={{ color: '#00ff00' }}>
                                {stats.liveSpace === '—' ? '—' : `${stats.liveSpace} KB`}
                            </b>
                        </div>
                    </div>

                </div>

            </main>
        </div>
    );
};

export default Visualizer;