import { useState, useRef } from 'react';
import ArrayBar from './ArrayBar';
import { getBubbleSortSteps }    from '../algorithms/bubbleSort';
import { getSelectionSortSteps } from '../algorithms/selectionSort';
import { getInsertionSortSteps } from '../algorithms/insertionSort';
import { getMergeSortSteps }     from '../algorithms/mergeSort';
import confetti from 'canvas-confetti';


const ALGO_MAP = {
  bubble:    { fn: getBubbleSortSteps, label: 'Bubble Sort',    color: '#f59e0b', complexity: 'O(n²)' },
  selection: { fn: getSelectionSortSteps, label: 'Selection Sort', color: '#f97316', complexity: 'O(n²)' },
  insertion: { fn: getInsertionSortSteps, label: 'Insertion Sort', color: '#8b5cf6', complexity: 'O(n²)' },
  merge:     { fn: getMergeSortSteps,    label: 'Merge Sort',    color: '#10b981', complexity: 'O(n log n)' },
};

// Dono panels ke liye ek reusable visualizer
function RacePanel({ label, color, complexity, array, currentStep, comparisons, swaps, finished, timeMs }) {
  const maxValue = array.length ? Math.max(...array) : 100;

  function getBarState(index) {
    if (!currentStep) return 'normal';
    if (currentStep.sorted?.includes(index)) return 'sorted';
    if (currentStep.comparing?.includes(index))
      return currentStep.swapped ? 'swapping' : 'comparing';
    return 'normal';
  }

  const colors = {
    normal:    '#334155',
    comparing: '#f59e0b',
    swapping:  '#ef4444',
    sorted:    '#10b981',
  };

  return (
    <div style={{
      flex: 1,
      background: '#111827',
      borderRadius: '12px',
      padding: '20px',
      border: finished ? `2px solid ${color}` : '1px solid #1f2937',
      transition: 'border 0.3s',
      position: 'relative',
      minWidth: 0,
    }}>
      {/* Winner badge */}
      {finished && (
        <div style={{
          position: 'absolute',
          top: '-14px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: color,
          color: '#000',
          fontSize: '12px',
          fontWeight: '700',
          padding: '4px 14px',
          borderRadius: '20px',
          whiteSpace: 'nowrap',
        }}>
          ✓ FINISHED — {timeMs}ms
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color }} />
          <span style={{ fontSize: '15px', fontWeight: '600', color: '#f1f5f9' }}>{label}</span>
          <span style={{
            marginLeft: 'auto',
            fontSize: '12px',
            padding: '2px 10px',
            borderRadius: '20px',
            background: '#1e293b',
            color: color,
            fontWeight: '500',
          }}>{complexity}</span>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
          {[
            { label: 'Comparisons', value: comparisons },
            { label: 'Swaps', value: swaps },
          ].map(({ label, value }) => (
            <div key={label} style={{ fontSize: '12px' }}>
              <span style={{ color: '#64748b' }}>{label}: </span>
              <span style={{ color: '#e2e8f0', fontWeight: '600', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bars */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '2px',
        height: '160px',
      }}>
        {array.map((value, index) => {
          const state = getBarState(index);
          return (
            <div
              key={index}
              style={{
                flex: 1,
                height: `${(value / maxValue) * 100}%`,
                backgroundColor: colors[state],
                borderRadius: '2px 2px 0 0',
                transition: 'height 0.08s ease, background-color 0.08s ease',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

// Array size ke hisaab se delay — bade array pe fast animate karo
function getDelay(size) {
  if (size <= 20) return 80;
  if (size <= 40) return 40;
  if (size <= 60) return 20;
  return 8;
}

function generateArray(size) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

function RaceMode() {
  const [arraySize, setArraySize] = useState(40);
  const [algo1, setAlgo1] = useState('bubble');
  const [algo2, setAlgo2] = useState('merge');
  const [isRacing, setIsRacing] = useState(false);
  const [hasRaced, setHasRaced] = useState(false);

  // State for each panel
  const [state1, setState1] = useState({ array: generateArray(40), currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });
  const [state2, setState2] = useState({ array: generateArray(40), currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });

  const timers = useRef([]);
  const finishTimes = useRef({ t1: 0, t2: 0 });

  function clearAllTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function resetRace() {
    clearAllTimers();
    setIsRacing(false);
    setHasRaced(false);
    const arr = generateArray(arraySize);
    setState1({ array: [...arr], currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });
    setState2({ array: [...arr], currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });
  }

  function handleSizeChange(newSize) {
    if (isRacing) return;
    setArraySize(newSize);
    const arr = generateArray(newSize);
    setState1({ array: [...arr], currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });
    setState2({ array: [...arr], currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });
    setHasRaced(false);
  }

  async function startRace() {
    clearAllTimers();
    setIsRacing(true);
    setHasRaced(true);
    finishTimes.current = { t1: 0, t2: 0 };

    const sharedArray = generateArray(arraySize);
    const steps1 = ALGO_MAP[algo1].fn([...sharedArray]);
    const steps2 = ALGO_MAP[algo2].fn([...sharedArray]);

    // Reset both panels with same array
    setState1({ array: [...sharedArray], currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });
    setState2({ array: [...sharedArray], currentStep: null, comparisons: 0, swaps: 0, finished: false, timeMs: 0 });

    const delay = getDelay(arraySize);
    const startTime = Date.now();

    let done1 = false, done2 = false;

    let firstFinished = null;

function checkBothDone() {
  if (done1 && done2) {
    setIsRacing(false);

    // Winner determine karo
    const winner = finishTimes.current.t1 <= finishTimes.current.t2 ? 'left' : 'right';

    confetti({
      particleCount: 120,
      spread: 70,
      origin: { x: winner === 'left' ? 0.25 : 0.75, y: 0.6 },
      colors: winner === 'left'
        ? [ALGO_MAP[algo1].color, '#ffffff', '#fbbf24']
        : [ALGO_MAP[algo2].color, '#ffffff', '#34d399'],
    });

    // Thodi der baad doosri side se bhi thoda confetti
    setTimeout(() => {
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { x: winner === 'left' ? 0.25 : 0.75, y: 0.5 },
        angle: winner === 'left' ? 60 : 120,
      });
    }, 300);
  }
}

    // Animate algo 1
    steps1.forEach((step, i) => {
      const t = setTimeout(() => {
        setState1({
          array: step.array,
          currentStep: step,
          comparisons: i,
          swaps: step.swapped ? Math.floor(i * 0.3) : Math.floor(i * 0.3),
          finished: i === steps1.length - 1,
          timeMs: i === steps1.length - 1 ? Date.now() - startTime : 0,
        });
        if (i === steps1.length - 1) { finishTimes.current.t1 = Date.now() - startTime; done1 = true; checkBothDone(); }
      }, i * delay);
      timers.current.push(t);
    });

    // Animate algo 2
    steps2.forEach((step, i) => {
      const t = setTimeout(() => {
        setState2({
          array: step.array,
          currentStep: step,
          comparisons: i,
          swaps: step.swapped ? Math.floor(i * 0.25) : Math.floor(i * 0.25),
          finished: i === steps2.length - 1,
          timeMs: i === steps2.length - 1 ? Date.now() - startTime : 0,
        });
        if (i === steps2.length - 1) { finishTimes.current.t2 = Date.now() - startTime; done2 = true; checkBothDone(); }
      }, i * delay);
      timers.current.push(t);
    });
  }

  const algoOptions = Object.entries(ALGO_MAP);

  return (
    <div>
      {/* Config row */}
      <div style={{
        background: '#111827',
        borderRadius: '12px',
        padding: '16px 20px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        flexWrap: 'wrap',
      }}>
        {/* Algo 1 picker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Algorithm 1</span>
          <select
            value={algo1}
            onChange={e => { if (!isRacing) setAlgo1(e.target.value); }}
            style={{
              background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155',
              borderRadius: '8px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer',
            }}
          >
            {algoOptions.map(([id, { label }]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>

        <div style={{ fontSize: '18px', color: '#475569', alignSelf: 'flex-end', paddingBottom: '6px' }}>vs</div>

        {/* Algo 2 picker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Algorithm 2</span>
          <select
            value={algo2}
            onChange={e => { if (!isRacing) setAlgo2(e.target.value); }}
            style={{
              background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155',
              borderRadius: '8px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer',
            }}
          >
            {algoOptions.map(([id, { label }]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </div>

        {/* Array size */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Array Size: {arraySize}
          </span>
          <input
            type="range" min="10" max="80" step="5" value={arraySize}
            onChange={e => handleSizeChange(Number(e.target.value))}
            disabled={isRacing}
            style={{ width: '120px', accentColor: '#6366f1' }}
          />
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto', alignSelf: 'flex-end' }}>
          <button
            onClick={startRace}
            disabled={isRacing || algo1 === algo2}
            style={{
              padding: '8px 24px',
              background: isRacing || algo1 === algo2 ? '#1e293b' : '#4f46e5',
              color: isRacing || algo1 === algo2 ? '#475569' : '#fff',
              border: 'none', borderRadius: '8px',
              fontSize: '14px', fontWeight: '600',
              cursor: isRacing || algo1 === algo2 ? 'not-allowed' : 'pointer',
            }}
          >
            {isRacing ? 'Racing...' : '🏁 Race shuru karo'}
          </button>
          <button
            onClick={resetRace}
            disabled={isRacing}
            style={{
              padding: '8px 16px',
              background: 'transparent',
              color: '#64748b',
              border: '1px solid #1f2937',
              borderRadius: '8px', fontSize: '13px',
              cursor: isRacing ? 'not-allowed' : 'pointer',
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {algo1 === algo2 && (
        <p style={{ fontSize: '13px', color: '#f59e0b', marginBottom: '12px' }}>
          ⚠ Alag alag algorithms choose karo race ke liye
        </p>
      )}

      {/* Race panels */}
      <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
        <RacePanel
          label={ALGO_MAP[algo1].label}
          color={ALGO_MAP[algo1].color}
          complexity={ALGO_MAP[algo1].complexity}
          {...state1}
        />
        <RacePanel
          label={ALGO_MAP[algo2].label}
          color={ALGO_MAP[algo2].color}
          complexity={ALGO_MAP[algo2].complexity}
          {...state2}
        />
      </div>

      {/* Result banner */}
      {state1.finished && state2.finished && (
        <div style={{
          marginTop: '20px',
          padding: '16px 20px',
          background: '#0f172a',
          borderRadius: '12px',
          border: '1px solid #1e293b',
          fontSize: '14px',
          color: '#94a3b8',
          lineHeight: '1.7',
        }}>
          <strong style={{ color: '#f1f5f9' }}>Result: </strong>
          {state1.timeMs < state2.timeMs
            ? `${ALGO_MAP[algo1].label} (${ALGO_MAP[algo1].complexity}) ne ${ALGO_MAP[algo2].label} ko ${state2.timeMs - state1.timeMs}ms se haraaya`
            : `${ALGO_MAP[algo2].label} (${ALGO_MAP[algo2].complexity}) ne ${ALGO_MAP[algo1].label} ko ${state1.timeMs - state2.timeMs}ms se haraaya`
          }
          {' — '}
          {(algo1 === 'merge' || algo2 === 'merge')
            ? 'O(n log n) algorithm hamesha O(n²) se faster hoga jab array bada ho'
            : 'Dono O(n²) hain, isliye results similar hote hain'
          }
        </div>
      )}
    </div>
  );
}

export default RaceMode;