import { useState, useEffect } from 'react';
import { bubbleSort, selectionSort } from '../utils/sortingAlgos';
import '../styles/RaceMode.css';

const ALGOS = ['Bubble Sort', 'Selection Sort'];

const SIZES = [
    { label: '20 elements', value: 20 },
    { label: '40 elements', value: 40 },
    { label: '60 elements', value: 60 },
];

const defaultStats = () => ({ comparisons: 0, swaps: 0, time: '0' });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export default function RaceMode() {
    const [arraySize, setArraySize] = useState(40);
    const [algo1, setAlgo1]         = useState('Bubble Sort');
    const [algo2, setAlgo2]         = useState('Selection Sort');
    const [arrays, setArrays]       = useState({ arr1: [], arr2: [] });
    const [isRacing, setIsRacing]   = useState(false);
    const [activeIdx, setActiveIdx] = useState({ idx1: [], idx2: [] });
    const [stats1, setStats1]       = useState(defaultStats());
    const [stats2, setStats2]       = useState(defaultStats());

    const generateArrays = () => {
        if (isRacing) return;
        const arr = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 150) + 10);
        setArrays({ arr1: [...arr], arr2: [...arr] });
        setStats1(defaultStats());
        setStats2(defaultStats());
        setActiveIdx({ idx1: [], idx2: [] });
    };

    useEffect(() => { generateArrays(); }, [arraySize]);

    // Animates one track's sorting frames
    const runAnimation = async (animations, setArr, setStat, setIdx) => {
        for (const ani of animations) {
            setIdx(ani.indices || []);

            if (ani.type === 'compare') {
                setStat(prev => ({ ...prev, comparisons: prev.comparisons + 1 }));
            } else if (ani.type === 'swap') {
                setStat(prev => ({ ...prev, swaps: prev.swaps + 1 }));
                setArr(prev => {
                    const next = [...prev];
                    next[ani.indices[0]] = ani.values[0];
                    next[ani.indices[1]] = ani.values[1];
                    return next;
                });
            }

            await sleep(5);
        }
        setIdx([]);
    };

    const startRace = async () => {
        setIsRacing(true);

        const res1 = algo1 === 'Bubble Sort' ? bubbleSort(arrays.arr1) : selectionSort(arrays.arr1);
        const res2 = algo2 === 'Bubble Sort' ? bubbleSort(arrays.arr2) : selectionSort(arrays.arr2);

        setStats1(p => ({ ...p, time: res1.liveTime }));
        setStats2(p => ({ ...p, time: res2.liveTime }));

        // Run both tracks in parallel
        await Promise.all([
            runAnimation(
                res1.animations,
                fn => setArrays(p => ({ ...p, arr1: fn(p.arr1) })),
                setStats1,
                val => setActiveIdx(p => ({ ...p, idx1: val }))
            ),
            runAnimation(
                res2.animations,
                fn => setArrays(p => ({ ...p, arr2: fn(p.arr2) })),
                setStats2,
                val => setActiveIdx(p => ({ ...p, idx2: val }))
            ),
        ]);

        setIsRacing(false);
    };

    return (
        <div className="race-container">

            <h1 className="race-title">Algorithm Race</h1>
            <p className="race-subtitle">May the fastest algorithm win!</p>

            {/* Controls */}
            <div className="race-controls-card">

                <div className="ctrl-group">
                    <label>Algorithm 1</label>
                    <select value={algo1} onChange={e => setAlgo1(e.target.value)} disabled={isRacing}>
                        {ALGOS.map(a => <option key={a}>{a}</option>)}
                    </select>
                </div>

                <span className="vs-text">VS</span>

                <div className="ctrl-group">
                    <label>Algorithm 2</label>
                    <select value={algo2} onChange={e => setAlgo2(e.target.value)} disabled={isRacing}>
                        {ALGOS.map(a => <option key={a}>{a}</option>)}
                    </select>
                </div>

                <div className="ctrl-group">
                    <label>Array Size</label>
                    <select value={arraySize} onChange={e => setArraySize(Number(e.target.value))} disabled={isRacing}>
                        {SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                </div>

                <button className="start-btn" onClick={startRace} disabled={isRacing}>
                    {isRacing ? 'Racing...' : 'Start Race'}
                </button>

                <button className="reset-btn" onClick={generateArrays} disabled={isRacing}>
                    Reset
                </button>

            </div>

            {/* Track 1 */}
            <div className="track-box">
                <div className="track-info">
                    <h3>{algo1}</h3>
                    <div className="track-stats">
                        <span>Comparisons: <b>{stats1.comparisons}</b></span>
                        <span>Swaps: <b>{stats1.swaps}</b></span>
                        <span>Time: <b>{stats1.time} ms</b></span>
                    </div>
                </div>
                <div className="race-bars">
                    {arrays.arr1.map((val, i) => (
                        <div
                            key={i}
                            className={`r-bar ${activeIdx.idx1.includes(i) ? 'active' : ''}`}
                            style={{ height: `${val}px` }}
                        />
                    ))}
                </div>
            </div>

            {/* Track 2 */}
            <div className="track-box">
                <div className="track-info">
                    <h3>{algo2}</h3>
                    <div className="track-stats">
                        <span>Comparisons: <b>{stats2.comparisons}</b></span>
                        <span>Swaps: <b>{stats2.swaps}</b></span>
                        <span>Time: <b>{stats2.time} ms</b></span>
                    </div>
                </div>
                <div className="race-bars">
                    {arrays.arr2.map((val, i) => (
                        <div
                            key={i}
                            className={`r-bar alt ${activeIdx.idx2.includes(i) ? 'active' : ''}`}
                            style={{ height: `${val}px` }}
                        />
                    ))}
                </div>
            </div>

        </div>
    );
}