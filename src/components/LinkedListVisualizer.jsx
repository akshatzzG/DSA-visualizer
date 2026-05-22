import { useState, useEffect, useRef } from 'react';

// Ek node ka visual component
function NodeBox({ value, isNew, isDeleting, isHead, isTail }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      animation: isNew ? 'popIn 0.3s ease' : isDeleting ? 'fadeOut 0.3s ease forwards' : 'none',
    }}>
      {/* Node box */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
      }}>
        {/* Label */}
        <span style={{
          fontSize: '10px',
          color: isHead ? '#818cf8' : isTail ? '#34d399' : 'transparent',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          height: '14px',
        }}>
          {isHead ? 'HEAD' : isTail ? 'TAIL' : ''}
        </span>

        {/* Box */}
        <div style={{
          display: 'flex',
          border: `2px solid ${isNew ? '#818cf8' : '#334155'}`,
          borderRadius: '8px',
          overflow: 'hidden',
          transition: 'border-color 0.3s',
          boxShadow: isNew ? '0 0 12px rgba(129,140,248,0.4)' : 'none',
        }}>
          {/* Value cell */}
          <div style={{
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isNew ? '#1e1b4b' : '#1e293b',
            fontSize: '16px',
            fontWeight: '600',
            color: '#f1f5f9',
            transition: 'background 0.3s',
          }}>
            {value}
          </div>
          {/* Next pointer cell */}
          <div style={{
            width: '28px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#0f172a',
            borderLeft: '1px solid #334155',
            fontSize: '14px',
            color: '#475569',
          }}>
            →
          </div>
        </div>
      </div>

      {/* Arrow between nodes */}
      {!isTail && (
        <div style={{
          width: '32px',
          height: '2px',
          background: '#334155',
          position: 'relative',
          margin: '0 -2px',
          marginTop: '18px',
        }}>
          <div style={{
            position: 'absolute',
            right: '-6px',
            top: '-4px',
            width: '0',
            height: '0',
            borderTop: '5px solid transparent',
            borderBottom: '5px solid transparent',
            borderLeft: '8px solid #334155',
          }} />
        </div>
      )}

      {/* NULL at tail */}
      {isTail && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          marginTop: '18px',
          marginLeft: '4px',
        }}>
          <div style={{
            width: '24px',
            height: '2px',
            background: '#334155',
          }} />
          <span style={{
            fontSize: '12px',
            color: '#475569',
            fontFamily: 'monospace',
          }}>NULL</span>
        </div>
      )}
    </div>
  );
}

// Empty list component
function EmptyList() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '20px',
    }}>
      <span style={{ fontSize: '13px', color: '#475569', fontFamily: 'monospace' }}>HEAD</span>
      <div style={{ width: '32px', height: '2px', background: '#334155', position: 'relative' }}>
        <div style={{
          position: 'absolute', right: '-6px', top: '-4px',
          width: 0, height: 0,
          borderTop: '5px solid transparent',
          borderBottom: '5px solid transparent',
          borderLeft: '8px solid #334155',
        }} />
      </div>
      <span style={{ fontSize: '13px', color: '#475569', fontFamily: 'monospace' }}>NULL</span>
    </div>
  );
}

let idCounter = 0;

function LinkedListVisualizer() {
  const [nodes, setNodes] = useState([
    { id: ++idCounter, value: 10, isNew: false },
    { id: ++idCounter, value: 25, isNew: false },
    { id: ++idCounter, value: 37, isNew: false },
    { id: ++idCounter, value: 42, isNew: false },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [indexVal, setIndexVal] = useState('');
  const [message, setMessage] = useState('Linked List ready — operations try karo!');
  const [deletingId, setDeletingId] = useState(null);

  function showMessage(msg) {
    setMessage(msg);
  }

  // Naya node highlight hata do thodi der baad
  function clearNewFlags() {
    setTimeout(() => {
      setNodes(prev => prev.map(n => ({ ...n, isNew: false })));
    }, 800);
  }

  function insertAtHead() {
    const val = parseInt(inputVal);
    if (isNaN(val)) { showMessage('⚠ Pehle ek number daalo'); return; }
    const newNode = { id: ++idCounter, value: val, isNew: true };
    setNodes(prev => [newNode, ...prev]);
    showMessage(`✓ ${val} ko HEAD pe insert kiya — O(1) operation`);
    setInputVal('');
    clearNewFlags();
  }

  function insertAtTail() {
    const val = parseInt(inputVal);
    if (isNaN(val)) { showMessage('⚠ Pehle ek number daalo'); return; }
    const newNode = { id: ++idCounter, value: val, isNew: true };
    setNodes(prev => [...prev, newNode]);
    showMessage(`✓ ${val} ko TAIL pe insert kiya — O(n) operation, traverse karna pada`);
    setInputVal('');
    clearNewFlags();
  }

  function insertAtIndex() {
    const val = parseInt(inputVal);
    const idx = parseInt(indexVal);
    if (isNaN(val) || isNaN(idx)) { showMessage('⚠ Value aur Index dono daalo'); return; }
    if (idx < 0 || idx > nodes.length) { showMessage(`⚠ Index 0 se ${nodes.length} ke beech hona chahiye`); return; }
    const newNode = { id: ++idCounter, value: val, isNew: true };
    setNodes(prev => {
      const copy = [...prev];
      copy.splice(idx, 0, newNode);
      return copy;
    });
    showMessage(`✓ ${val} ko index ${idx} pe insert kiya — O(n) operation`);
    setInputVal('');
    setIndexVal('');
    clearNewFlags();
  }

  function deleteHead() {
    if (nodes.length === 0) { showMessage('⚠ List empty hai'); return; }
    const head = nodes[0];
    setDeletingId(head.id);
    showMessage(`✓ HEAD (${head.value}) delete kiya — O(1) operation`);
    setTimeout(() => {
      setNodes(prev => prev.filter(n => n.id !== head.id));
      setDeletingId(null);
    }, 300);
  }

  function deleteTail() {
    if (nodes.length === 0) { showMessage('⚠ List empty hai'); return; }
    const tail = nodes[nodes.length - 1];
    setDeletingId(tail.id);
    showMessage(`✓ TAIL (${tail.value}) delete kiya — O(n) operation, traverse karna pada`);
    setTimeout(() => {
      setNodes(prev => prev.filter(n => n.id !== tail.id));
      setDeletingId(null);
    }, 300);
  }

  function deleteAtIndex() {
    const idx = parseInt(indexVal);
    if (isNaN(idx)) { showMessage('⚠ Index daalo'); return; }
    if (idx < 0 || idx >= nodes.length) { showMessage(`⚠ Index 0 se ${nodes.length - 1} ke beech hona chahiye`); return; }
    const target = nodes[idx];
    setDeletingId(target.id);
    showMessage(`✓ Index ${idx} (value: ${target.value}) delete kiya — O(n) operation`);
    setTimeout(() => {
      setNodes(prev => prev.filter(n => n.id !== target.id));
      setDeletingId(null);
    }, 300);
  }

  function resetList() {
    idCounter = 0;
    setNodes([
      { id: ++idCounter, value: 10, isNew: false },
      { id: ++idCounter, value: 25, isNew: false },
      { id: ++idCounter, value: 37, isNew: false },
      { id: ++idCounter, value: 42, isNew: false },
    ]);
    setMessage('List reset ho gayi!');
  }

  const btnStyle = (color = '#4f46e5') => ({
    padding: '7px 14px',
    background: color,
    color: '#fff',
    border: 'none',
    borderRadius: '7px',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
  });

  const outlineBtn = {
    padding: '7px 14px',
    background: 'transparent',
    color: '#94a3b8',
    border: '1px solid #334155',
    borderRadius: '7px',
    fontSize: '12px',
    cursor: 'pointer',
  };

  const inputStyle = {
    padding: '7px 12px',
    background: '#1e293b',
    color: '#f1f5f9',
    border: '1px solid #334155',
    borderRadius: '7px',
    fontSize: '13px',
    width: '72px',
    outline: 'none',
  };

  return (
    <div>
      {/* Controls */}
      <div style={{
        background: '#111827',
        borderRadius: '12px',
        padding: '16px 20px',
        marginBottom: '20px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
      }}>
        <input
          style={inputStyle}
          placeholder="Value"
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && insertAtTail()}
          type="number"
        />
        <input
          style={inputStyle}
          placeholder="Index"
          value={indexVal}
          onChange={e => setIndexVal(e.target.value)}
          type="number"
        />

        <div style={{ width: '1px', height: '28px', background: '#1f2937' }} />

        <button style={btnStyle('#4f46e5')} onClick={insertAtHead}>+ Head</button>
        <button style={btnStyle('#0891b2')} onClick={insertAtTail}>+ Tail</button>
        <button style={btnStyle('#0f766e')} onClick={insertAtIndex}>+ Index</button>

        <div style={{ width: '1px', height: '28px', background: '#1f2937' }} />

        <button style={btnStyle('#dc2626')} onClick={deleteHead}>− Head</button>
        <button style={btnStyle('#b91c1c')} onClick={deleteTail}>− Tail</button>
        <button style={btnStyle('#991b1b')} onClick={deleteAtIndex}>− Index</button>

        <button style={{ ...outlineBtn, marginLeft: 'auto' }} onClick={resetList}>Reset</button>
      </div>

      {/* Visualization area */}
      <div style={{
        background: '#0f172a',
        borderRadius: '12px',
        padding: '32px 24px',
        minHeight: '140px',
        overflowX: 'auto',
      }}>
        {nodes.length === 0 ? (
          <EmptyList />
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0',
            flexWrap: 'nowrap',
          }}>
            {nodes.map((node, index) => (
              <div
                key={node.id}
                style={{
                  opacity: deletingId === node.id ? 0 : 1,
                  transition: 'opacity 0.3s ease',
                }}
              >
                <NodeBox
                  value={node.value}
                  isNew={node.isNew}
                  isDeleting={deletingId === node.id}
                  isHead={index === 0}
                  isTail={index === nodes.length - 1}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status */}
      <div style={{
        marginTop: '12px',
        padding: '12px 16px',
        background: '#111827',
        borderRadius: '8px',
        fontSize: '13px',
        color: '#94a3b8',
        borderLeft: '3px solid #4f46e5',
      }}>
        {message}
      </div>

      {/* Info cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
        marginTop: '16px',
      }}>
        {[
          { op: 'Insert at Head', time: 'O(1)', why: 'Bas head pointer update karo' },
          { op: 'Insert at Tail', time: 'O(n)', why: 'Pura traverse karna padta hai' },
          { op: 'Delete at Head', time: 'O(1)', why: 'Bas head pointer aage karo' },
          { op: 'Search', time: 'O(n)', why: 'Linear scan karna padta hai' },
        ].map(({ op, time, why }) => (
          <div key={op} style={{
            background: '#111827',
            borderRadius: '8px',
            padding: '12px',
          }}>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>{op}</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#818cf8', marginBottom: '4px' }}>{time}</div>
            <div style={{ fontSize: '11px', color: '#475569' }}>{why}</div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes popIn {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fadeOut {
          to { transform: scale(0.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export default LinkedListVisualizer;