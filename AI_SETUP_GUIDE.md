# 🤖 AI DSA Assistant Guide

Your DSA Visualizer now has **two AI features** powered by OpenAI's GPT-4o Mini model:

## ✨ Features

### 1. **Step-by-Step Explanations** 📖
- Available in the **Sorting Visualizer** tab
- Click "Ask AI — Why did this step happen?" during or after sorting
- Get real-time explanations of what's happening at each step
- Works with all sorting algorithms (Bubble, Selection, Insertion, Merge)

### 2. **DSA Chat Assistant** 💬
- Click the floating **💬** button in the bottom-right corner
- Ask any question about Data Structures and Algorithms
- Get explanations for concepts, algorithms, complexity analysis, etc.
- Available globally across all tabs

## 🔧 Setup Instructions

### Step 1: Get an OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. Sign up or log in to your account
3. Click **"Create new secret key"**
4. Copy the key

### Step 2: Add the API Key
1. Open the `.env` file in your project root
2. Replace the placeholder with your actual key:
   ```
   VITE_OPENAI_API_KEY=sk-proj-xxx...xxx
   ```
3. Save the file

### Step 3: Restart the Dev Server
```bash
npm run dev
```

## 💡 Example Questions to Ask the AI

**About Sorting:**
- "How does bubble sort work?"
- "What's the difference between merge sort and quicksort?"
- "Why is merge sort O(n log n)?"

**About Data Structures:**
- "Explain binary search trees"
- "What's the difference between arrays and linked lists?"
- "How do hash tables prevent collisions?"

**About Complexity:**
- "What does O(n log n) mean?"
- "Why is quicksort faster than bubble sort on average?"

## ⚙️ Customization

### Change AI Personality
Edit `src/components/DsaChat.jsx` line 42-49 or `src/components/AiExplainer.jsx` line 23-28 to modify the system prompt.

### Adjust Response Length
Change `max_tokens` values:
- In `AiExplainer.jsx`: Line 49 (currently 150)
- In `DsaChat.jsx`: Line 84 (currently 500)

### Use a Different Model
Replace `'gpt-4o-mini'` with:
- `'gpt-4'` (more powerful, higher cost)
- `'gpt-3.5-turbo'` (faster, cheaper)

## 🚨 Troubleshooting

**Error: "API key not configured"**
- Make sure `.env` has the correct variable name: `VITE_OPENAI_API_KEY`
- Restart the dev server after editing `.env`

**Error: "Connection error"**
- Check your internet connection
- Verify the API key is valid and not expired
- Make sure you have sufficient API credits

**No response from AI**
- Check if the response appears - it might just be slow
- Try asking a simpler question
- Verify your API key has access to the model

## 📊 Costs

- **GPT-4o Mini** is affordable: ~$0.00015 per 1K input tokens, $0.0006 per 1K output tokens
- Typical request costs <$0.001
- Set up billing alerts in your OpenAI account to avoid surprises

## 🔐 Security

- Your API key is stored locally in `.env`
- **Never commit `.env` to git** - it's in `.gitignore` by default
- If you accidentally expose your key, regenerate it immediately in the OpenAI console

---

Enjoy learning DSA! 🚀