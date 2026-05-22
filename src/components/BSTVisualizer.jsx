import { useState, useEffect, useRef } from 'react';

// ─── Tree logic (pure JS, no React) ───────────────────────────

class TreeNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
  }
}

function insertBST(root, value) {
  if (!root) return new TreeNode(value);
  if (value < root.value) root.left  = insertBST(root.left,  value);
  else if (value > root.value) root.right = insertBST(root.right, value);
  return root;
}

function deleteBST(root, value) {
  if (!root) return null;
  if (value < root.value) { root.left  = deleteBST(root.left,  value); return root; }
  if (value > root.value) { root.right = deleteBST(root.right, value); return root; }
  if (!root.left)  return root.right;
  if (!root.right) return root.left;
  // two children — inorder successor
  let successor = root.right;
  while (successor.left) successor = successor.left;
  root.value = successor.value;
  root.right = deleteBST(root.right, successor.value);
  return root;
}

function searchBST(root, value) {
  const path = [];
  let cur = root;
  while (cur) {
    path.push(cur.value);
    if (value === cur.value) return path;
    cur = value < cur.value ? cur.left : cur.right;
  }
  return path; // not found — path so far
}

// Traversal orders
function inorder(node, result = [])   { if (!node) return result; inorder(node.left, result); result.push(node.value); inorder(node.right, result); return result; }
function preorder(node, result = [])  { if (!node) return result; result.push(node.value); preorder(node.left, result); preorder(node.right, result); return result; }
function postorder(node, result = []) { if (!node) return result; postorder(node.left, result); postorder(node.right, result); result.push(node.value); return result; }

// ─── Layout: assign x,y to every node ────────────────────────

function assignPositions(node, depth = 0, counter = { val: 0 }) {
  if (!node) return null;
  const left  = assignPositions(node.left,  depth + 1, counter);
  const x     = counter.val++;
  const right = assignPositions(node.right, depth + 1, counter);
  return { value: node.value, x, y: depth, left, right };
}

// ─── SVG Tree Renderer ────────────────────────────────────────

const NODE_R   = 22;
const H_GAP    = 52;
const V_GAP    = 70;
const PAD      = 40;

function TreeSVG({ layoutRoot, highlighted, searchPath, totalNodes }) {
  if (!layoutRoot) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#475569', fontSize: '14px' }}>
      Tree empty hai — koi number insert karo
    </div>
  );

  const svgWidth  = (totalNodes) * H_GAP + PAD * 2;
  const maxDepth  = getMaxDepth(layoutRoot);
  const svgHeight = (maxDepth + 1) * V_GAP + PAD * 2;

  const edges = [];
  const nodes = [];

  function collect(node) {
    if (!node) return;
    const cx = PAD + node.x * H_GAP;
    const cy = PAD + node.y * V_GAP;

    if (node.left) {
      const lx = PAD + node.left.x  * H_GAP;
      const ly = PAD + node.left.y  * V_GAP;
      edges.push(<line key={`e-${node.value}-l`} x1={cx} y1={cy} x2={lx} y2={ly} stroke="#334155" strokeWidth="2" />);
    }
    if (node.right) {
      const rx = PAD + node.right.x * H_GAP;
      const ry = PAD + node.right.y * V_GAP;
      edges.push(<line key={`e-${node.value}-r`} x1={cx} y1={cy} x2={rx} y2={ry} stroke="#334155" strokeWidth="2" />);
    }

    const isHighlighted  = highlighted === node.value;
    const inSearchPath   = searchPath.includes(node.value);
    const isSearchTarget = searchPath.length > 0 && searchPath[searchPath.length - 1] === node.value;

    let fill   = '#1e293b';
    let stroke = '#334155';
    let textColor = '#f1f5f9';

    if (isSearchTarget)       { fill = '#065f46'; stroke = '#34d399'; }
    else if (inSearchPath)    { fill = '#1e3a5f'; stroke = '#3b82f6'; }
    else if (isHighlighted)   { fill = '#1e1b4b'; stroke = '#818cf8'; }

    nodes.push(
      <g key={`n-${node.value}`}>
        <circle
          cx={cx} cy={cy} r={NODE_R}
          fill={fill} stroke={stroke} strokeWidth="2"
          style={{ transition: 'fill 0.3s, stroke 0.3s' }}
        />
        <text
          x={cx} y={cy + 5}
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill={textColor}
          style={{ userSelect: 'none' }}
        >
          {node.value}
        </text>
      </g>
    );

    collect(node.left);
    collect(node.right);
  }

  collect(layoutRoot);

  return (
    <svg
      width={svgWidth}
      height={svgHeight}
      style={{ display: 'block', minWidth: svgWidth }}
    >
      {edges}
      {nodes}
    </svg>
  );
}

function getMaxDepth(node) {
  if (!node) return -1;
  return 1 + Math.max(getMaxDepth(node.left), getMaxDepth(node.right));
}

// ─── Deep clone (so React re-renders) ────────────────────────

function cloneTree(node) {
  if (!node) return null;
  const n = new TreeNode(node.value);
  n.left  = cloneTree(node.left);
  n.right = cloneTree(node.right);
  return n;
}

// ─── Main Component ───────────────────────────────────────────

const DEFAULT_VALUES = [50, 30, 70, 20, 40, 60, 80];

function buildDefaultTree() {
  let root = null;
  DEFAULT_VALUES.forEach(v => { root = insertBST(root, v); });
  return root;
}

function BSTVisualizer() {
  const [root,        setRoot]        = useState(buildDefaultTree);
  const [inputVal,    setInputVal]    = useState('');
  const [highlighted, setHighlighted] = useState(null);
  const [searchPath,  setSearchPath]  = useState([]);
  const [traversalResult, setTraversalResult] = useState(null);
  const [traversalActive, setTraversalActive] = useState([]); // currently highlighted during animation
  const [message,     setMessage]     = useState('BST ready — insert, delete, search ya traversal try karo!');
  const animTimers = useRef([]);

  function clearTimers() { animTimers.current.forEach(clearTimeout); animTimers.current = []; }

  function countNodes(node) { if (!node) return 0; return 1 + countNodes(node.left) + countNodes(node.right); }

  const layoutRoot = root ? assignPositions(cloneTree(root)) : null;
  const totalNodes = countNodes(root);

  // ── Insert ──
  function handleInsert() {
    const val = parseInt(inputVal);
    if (isNaN(val)) { setMessage('⚠ Ek valid number daalo'); return; }
    if (val < 1 || val > 999) { setMessage('⚠ 1 se 999 ke beech number daalo'); return; }
    const newRoot = insertBST(cloneTree(root), val);
    setRoot(newRoot);
    setHighlighted(val);
    setSearchPath([]);
    setMessage(`✓ ${val} insert kiya — BST property maintain hui: left < root < right`);
    setInputVal('');
    setTimeout(() => setHighlighted(null), 1000);
  }

  // ── Delete ──
  function handleDelete() {
    const val = parseInt(inputVal);
    if (isNaN(val)) { setMessage('⚠ Ek valid number daalo'); return; }
    const newRoot = deleteBST(cloneTree(root), val);
    setRoot(newRoot);
    setSearchPath([]);
    setMessage(`✓ ${val} delete kiya`);
    setInputVal('');
  }

  // ── Search ──
  function handleSearch() {
    const val = parseInt(inputVal);
    if (isNaN(val)) { setMessage('⚠ Ek valid number daalo'); return; }
    const path = searchBST(root, val);
    const found = path[path.length - 1] === val;
    setSearchPath(path);
    setMessage(
      found
        ? `✓ ${val} mila! Path: ${path.join(' → ')} — ${path.length} steps (O(log n) balanced tree mein)`
        : `✗ ${val} nahi mila. Search path: ${path.join(' → ')} — BST pe O(log n) search`
    );
    setInputVal('');
    setTimeout(() => setSearchPath([]), 2500);
  }

  // ── Traversal animation ──
  function animateTraversal(order) {
    clearTimers();
    setSearchPath([]);
    let result;
    if (order === 'inorder')   result = inorder(root);
    if (order === 'preorder')  result = preorder(root);
    if (order === 'postorder') result = postorder(root);

    setTraversalResult({ order, result });
    setTraversalActive([]);

    const descriptions = {
      inorder:   'Inorder (Left → Root → Right) — sorted output milta hai BST mein',
      preorder:  'Preorder (Root → Left → Right) — tree copy/serialize karne ke kaam aata hai',
      postorder: 'Postorder (Left → Right → Root) — tree delete karne mein use hota hai',
    };
    setMessage(`${descriptions[order]} → [${result.join(', ')}]`);

    result.forEach((val, i) => {
      const t = setTimeout(() => {
        setTraversalActive(result.slice(0, i + 1));
      }, i * 400);
      animTimers.current.push(t);
    });

    const clearT = setTimeout(() => setTraversalActive([]), result.length * 400 + 800);
    animTimers.current.push(clearT);
  }

  function handleReset() {
    clearTimers();
    setRoot(buildDefaultTree());
    setHighlighted(null);
    setSearchPath([]);
    setTraversalResult(null);
    setTraversalActive([]);
    setMessage('Tree reset ho gayi!');
    setInputVal('');
  }

  // ── Styles ──
  const btnStyle = (bg) => ({
    padding: '7px 14px', background: bg, color: '#fff',
    border: 'none', borderRadius: '7px', fontSize: '12px',
    fontWeight: '500', cursor: 'pointer',
  });
  const outlineBtn = {
    padding: '7px 14px', background: 'transparent', color: '#94a3b8',
    border: '1px solid #334155', borderRadius: '7px', fontSize: '12px', cursor: 'pointer',
  };
  const inputStyle = {
    padding: '7px 12px', background: '#1e293b', color: '#f1f5f9',
    border: '1px solid #334155', borderRadius: '7px',
    fontSize: '13px', width: '80px', outline: 'none',
  };

  return (
    <div>
      {/* Controls */}
      <div style={{
        background: '#111827', borderRadius: '12px',
        padding: '16px 20px', marginBottom: '20px',
        display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center',
      }}>
        <input
          style={inputStyle} placeholder="Value" type="number"
          value={inputVal} onChange={e => setInputVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleInsert()}
        />
        <button style={btnStyle('#4f46e5')} onClick={handleInsert}>Insert</button>
        <button style={btnStyle('#dc2626')} onClick={handleDelete}>Delete</button>
        <button style={btnStyle('#0891b2')} onClick={handleSearch}>Search</button>

        <div style={{ width: '1px', height: '28px', background: '#1f2937' }} />

        <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Traversal:</span>
        <button style={btnStyle('#059669')} onClick={() => animateTraversal('inorder')}>Inorder</button>
        <button style={btnStyle('#d97706')} onClick={() => animateTraversal('preorder')}>Preorder</button>
        <button style={btnStyle('#7c3aed')} onClick={() => animateTraversal('postorder')}>Postorder</button>

        <button style={{ ...outlineBtn, marginLeft: 'auto' }} onClick={handleReset}>Reset</button>
      </div>

      {/* SVG Canvas */}
      <div style={{
        background: '#0f172a', borderRadius: '12px',
        padding: '20px', overflowX: 'auto', minHeight: '200px',
      }}>
        <TreeSVG
          layoutRoot={layoutRoot}
          highlighted={highlighted}
          searchPath={searchPath.length > 0 ? searchPath : traversalActive}
          totalNodes={totalNodes}
        />
      </div>

      {/* Status */}
      <div style={{
        marginTop: '12px', padding: '12px 16px',
        background: '#111827', borderRadius: '8px',
        fontSize: '13px', color: '#94a3b8',
        borderLeft: '3px solid #6366f1', lineHeight: '1.6',
      }}>
        {message}
      </div>

      {/* Traversal sequence display */}
      {traversalResult && traversalActive.length > 0 && (
        <div style={{
          marginTop: '12px', padding: '12px 16px',
          background: '#0f172a', borderRadius: '8px',
          display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center',
        }}>
          <span style={{ fontSize: '12px', color: '#64748b', marginRight: '4px' }}>Order:</span>
          {traversalResult.result.map((val, i) => (
            <div key={i} style={{
              width: '32px', height: '32px',
              borderRadius: '50%',
              background: traversalActive.includes(val) ? '#1e1b4b' : '#111827',
              border: `2px solid ${traversalActive.includes(val) ? '#818cf8' : '#1f2937'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px', fontWeight: '600',
              color: traversalActive.includes(val) ? '#a5b4fc' : '#334155',
              transition: 'all 0.3s',
            }}>
              {val}
            </div>
          ))}
        </div>
      )}

      {/* Info cards */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '12px', marginTop: '16px',
      }}>
        {[
          { op: 'Insert',   time: 'O(log n)', sub: 'Balanced tree mein' },
          { op: 'Search',   time: 'O(log n)', sub: 'Har step half hota hai' },
          { op: 'Delete',   time: 'O(log n)', sub: 'Inorder successor dhundho' },
          { op: 'Worst case', time: 'O(n)',   sub: 'Sorted input = linked list' },
        ].map(({ op, time, sub }) => (
          <div key={op} style={{ background: '#111827', borderRadius: '8px', padding: '12px' }}>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>{op}</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#818cf8', marginBottom: '4px' }}>{time}</div>
            <div style={{ fontSize: '11px', color: '#475569' }}>{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BSTVisualizer;