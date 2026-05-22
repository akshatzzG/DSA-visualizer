const algorithms = [
  { id: 'bubble',    label: 'Bubble Sort',    complexity: 'O(n²)' },
  { id: 'selection', label: 'Selection Sort', complexity: 'O(n²)' },
  { id: 'insertion', label: 'Insertion Sort', complexity: 'O(n²)' },
  { id: 'merge',     label: 'Merge Sort',     complexity: 'O(n log n)' },
];

function AlgoSelector({ selected, onChange, disabled }) {
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
      {algorithms.map((algo) => (
        <button
          key={algo.id}
          onClick={() => onChange(algo.id)}
          disabled={disabled}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: selected === algo.id ? '1.5px solid #6366f1' : '1px solid #333',
            backgroundColor: selected === algo.id ? '#1e1b4b' : 'transparent',
            color: selected === algo.id ? '#a5b4fc' : '#888',
            fontSize: '13px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
          }}
        >
          {algo.label}
          <span style={{
            marginLeft: '8px',
            fontSize: '11px',
            color: selected === algo.id ? '#818cf8' : '#555',
          }}>
            {algo.complexity}
          </span>
        </button>
      ))}
    </div>
  );
}

export default AlgoSelector;