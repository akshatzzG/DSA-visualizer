function Controls({ onSort, onReset, speed, onSpeedChange, isSorting }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap',
      marginBottom: '32px',
    }}>
      <button
        onClick={onSort}
        disabled={isSorting}
        style={{
          padding: '10px 24px',
          backgroundColor: isSorting ? '#333' : '#6366f1',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '14px',
          cursor: isSorting ? 'not-allowed' : 'pointer',
          fontWeight: '500',
        }}
      >
        {isSorting ? 'Sorting...' : 'Sort karo'}
      </button>

      <button
        onClick={onReset}
        disabled={isSorting}
        style={{
          padding: '10px 24px',
          backgroundColor: 'transparent',
          color: '#aaa',
          border: '1px solid #333',
          borderRadius: '8px',
          fontSize: '14px',
          cursor: isSorting ? 'not-allowed' : 'pointer',
        }}
      >
        New Array
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
        <span style={{ fontSize: '13px', color: '#888' }}>Speed</span>
        <input
          type="range"
          min="1"
          max="5"
          step="1"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          style={{ width: '100px', accentColor: '#6366f1' }}
        />
        <span style={{ fontSize: '13px', color: '#ccc', minWidth: '16px' }}>{speed}</span>
      </div>
    </div>
  );
}

export default Controls;