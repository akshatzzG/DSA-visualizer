import { useState } from 'react';
import SortVisualizer from './components/SortVisualizer';
import RaceMode from './components/RaceMode';
import LinkedListVisualizer from './components/LinkedListVisualizer';
import BSTVisualizer from './components/BSTVisualizer';
import DsaChat from './components/DsaChat';
import './index.css';

const tabs = [
  { id: 'visualizer', label: '📊 Visualizer' },
  { id: 'race',       label: '🏁 Race Mode' },
  {id : 'linkedlist', label: '🔗 Linked List' },
  {id : 'bst', label: '🌳 Binary Search Tree' },
];

function App() {
  const [activeTab, setActiveTab] = useState('visualizer');

  return (
    <div className="app-container">
      <h1>DSA Visualizer</h1>
      <p className="subtitle">Algorithms ko aankhon se dekho — step by step</p>

      {/* Tab bar */}
      <div style={{
        display: 'flex',
        gap: '4px',
        marginBottom: '32px',
        background: '#111827',
        padding: '4px',
        borderRadius: '10px',
        width: 'fit-content',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === tab.id ? '#6366f1' : 'transparent',
              color: activeTab === tab.id ? '#fff' : '#64748b',
              fontSize: '14px',
              fontWeight: activeTab === tab.id ? '600' : '400',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      

      {activeTab === 'visualizer' && <SortVisualizer />}
      {activeTab === 'race'       && <RaceMode />}
      {activeTab === 'linkedlist' && <LinkedListVisualizer />}
      {activeTab === 'bst'        && <BSTVisualizer />}

      {/* AI Chat Assistant */}
      <DsaChat />
    </div>
  );
}

export default App;