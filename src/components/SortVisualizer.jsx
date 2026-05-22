import { useState, useRef } from 'react';
import ArrayBar from './ArrayBar';
import Controls from './Controls';
import AlgoSelector from './AlgoSelector';
import AiExplainer from './AiExplainer';
import { getBubbleSortSteps }    from '../algorithms/bubbleSort';
import { getSelectionSortSteps } from '../algorithms/selectionSort';
import { getInsertionSortSteps } from '../algorithms/insertionSort';
import { getMergeSortSteps }     from '../algorithms/mergeSort';
import { useArray } from '../hooks/useArray';

const ALGO_MAP = {
  bubble:    getBubbleSortSteps,
  selection: getSelectionSortSteps,
  insertion: getInsertionSortSteps,
  merge:     getMergeSortSteps,
};

const ALGO_NAMES = {
  bubble:    'Bubble Sort',
  selection: 'Selection Sort',
  insertion: 'Insertion Sort',
  merge:     'Merge Sort',
};

function SortVisualizer() {
  const { array, setArray, resetArray } = useArray();
  const [selectedAlgo, setSelectedAlgo] = useState('bubble');
  const [currentStep, setCurrentStep]   = useState(null);
  const [isSorting, setIsSorting]       = useState(false);
  const [speed, setSpeed]               = useState(3);
  const animationRef = useRef(null);

  const maxValue = Math.max(...array);

  function getBarState(index) {
    if (!currentStep) return 'normal';
    if (currentStep.sorted?.includes(index)) return 'sorted';
    if (currentStep.comparing?.includes(index))
      return currentStep.swapped ? 'swapping' : 'comparing';
    return 'normal';
  }

  function getDelay(spd) {
    return { 1: 400, 2: 200, 3: 100, 4: 50, 5: 15 }[spd];
  }

  async function startSort() {
    setIsSorting(true);
    const steps = ALGO_MAP[selectedAlgo](array);

    for (let i = 0; i < steps.length; i++) {
      await new Promise((resolve) => {
        animationRef.current = setTimeout(resolve, getDelay(speed));
      });
      setCurrentStep(steps[i]);
      setArray(steps[i].array);
    }

    setIsSorting(false);
  }

  function handleReset() {
    if (animationRef.current) clearTimeout(animationRef.current);
    setIsSorting(false);
    setCurrentStep(null);
    resetArray();
  }

  function handleAlgoChange(algo) {
    if (isSorting) return;
    setSelectedAlgo(algo);
    setCurrentStep(null);
    resetArray();
  }

  return (
    <div>
      <AlgoSelector
        selected={selectedAlgo}
        onChange={handleAlgoChange}
        disabled={isSorting}
      />

      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { color: '#6366f1', label: 'Unsorted' },
          { color: '#f59e0b', label: 'Comparing' },
          { color: '#ef4444', label: 'Swapping' },
          { color: '#10b981', label: 'Sorted' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: color }} />
            <span style={{ fontSize: '12px', color: '#888' }}>{label}</span>
          </div>
        ))}
      </div>

      <Controls
        onSort={startSort}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
        isSorting={isSorting}
      />

      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '3px',
        height: '280px',
        padding: '0 4px',
      }}>
        {array.map((value, index) => (
          <ArrayBar
            key={index}
            value={value}
            state={getBarState(index)}
            maxValue={maxValue}
          />
        ))}
      </div>

      <div style={{
        marginTop: '16px',
        padding: '12px 16px',
        backgroundColor: '#1a1a1a',
        borderRadius: '8px',
        fontSize: '13px',
        color: '#aaa',
        minHeight: '44px',
      }}>
        {!currentStep && `${ALGO_NAMES[selectedAlgo]} ready — Sort karo dabao`}
        {currentStep && !isSorting && 'Sorting complete!'}
        {currentStep && isSorting && currentStep.comparing?.length > 0 &&
          `Comparing: index ${currentStep.comparing[0]} (${array[currentStep.comparing[0]]}) vs index ${currentStep.comparing[1]} (${array[currentStep.comparing[1]]})${currentStep.swapped ? ' → Swap!' : ''}`
        }
      </div>

      <AiExplainer
        currentStep={currentStep}
        algorithm={ALGO_NAMES[selectedAlgo]}
        array={array}
      />
    </div>
  );
}

export default SortVisualizer;