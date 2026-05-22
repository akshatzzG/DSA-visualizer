import { useState } from 'react';

function AiExplainer({ currentStep, algorithm, array }) {
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);

  async function askAI() {
    setLoading(true);
    setExplanation('');

    const stepInfo = currentStep
      ? `Algorithm: ${algorithm}. Current array state: [${currentStep.array.join(', ')}]. 
         Comparing indices: ${currentStep.comparing.join(' and ')}. 
         Values at those indices: ${currentStep.comparing.map(i => currentStep.array[i]).join(' and ')}.
         Was a swap done: ${currentStep.swapped}.`
      : `Algorithm: ${algorithm}. Array: [${array.join(', ')}]. Sorting hasn't started yet.`;

    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
      
      if (!apiKey) {
        setExplanation('⚠️ API key not configured. Add VITE_OPENAI_API_KEY to .env file.');
        setLoading(false);
        return;
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are a friendly DSA teacher. Explain what's happening in this sorting step in 2-3 simple sentences. 
                       Use simple language that a beginner can understand. Be encouraging and clear. Keep technical terms (array, index, swap) but explain them simply.`
            },
            {
              role: 'user',
              content: `What's happening in this sorting step? ${stepInfo}`
            }
          ],
          max_tokens: 150,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        setExplanation(`Error: ${error.error?.message || 'API error'}`);
        setLoading(false);
        return;
      }

      const data = await response.json();
      setExplanation(data.choices?.[0]?.message?.content || 'No explanation available.');
    } catch (error) {
      setExplanation(`Connection error: ${error.message}`);
    }

    setLoading(false);
  }

  return (
    <div style={{ marginTop: '24px' }}>
      <button
        onClick={askAI}
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: loading ? '#1a1a2e' : '#312e81',
          color: loading ? '#555' : '#a5b4fc',
          border: '1px solid #3730a3',
          borderRadius: '8px',
          fontSize: '13px',
          cursor: loading ? 'wait' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span style={{ fontSize: '16px' }}>✦</span>
        {loading ? 'AI is thinking...' : 'Ask AI — Why did this step happen?'}
      </button>

      {explanation && (
        <div style={{
          marginTop: '12px',
          padding: '16px',
          backgroundColor: '#0f172a',
          border: '1px solid #1e3a5f',
          borderLeft: '3px solid #6366f1',
          borderRadius: '0 8px 8px 0',
          fontSize: '14px',
          color: '#cbd5e1',
          lineHeight: '1.7',
        }}>
          {explanation}
        </div>
      )}
    </div>
  );
}

export default AiExplainer;