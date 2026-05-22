// Ek bar = array ka ek element
// color alag hoga depending on state

function ArrayBar({ value, state, maxValue }) {
  const heightPercent = (value / maxValue) * 100;

  const colors = {
    normal:    '#6366f1', // purple — default
    comparing: '#f59e0b', // orange — abhi compare ho raha
    swapping:  '#ef4444', // red — swap ho raha
    sorted:    '#10b981', // green — final position
  };

  return (
    <div
      style={{
        height: `${heightPercent}%`,
        width: '100%',
        backgroundColor: colors[state] || colors.normal,
        borderRadius: '3px 3px 0 0',
        transition: 'height 0.1s ease, background-color 0.1s ease',
      }}
    />
  );
}

export default ArrayBar;