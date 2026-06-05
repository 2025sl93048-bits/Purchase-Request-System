// Direct REST implementation — mirrors the curl pattern in agent.sh exactly.
// No SDK dependency; avoids all SDK model-name / version mismatches.

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL  = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_INSTRUCTION = `You are PRS Assistant — a friendly helper embedded in the Purchase Request System (PRS).
Help users understand and navigate the app. Be concise and use bullet points for steps.

== APP OVERVIEW ==
PRS automates procurement across 4 departments in this chain:
  Production → Warehouse → Purchase → Finance

== DEPARTMENTS & PAGES ==
PRODUCTION  → /bom (add/edit BOM items for orders), /status, /reports
WAREHOUSE   → /bom (view), /stock (enter available stock, shortfall auto-computed), /purchase-plan (create plans), /status
PURCHASE    → /purchase-plan (view plans), /purchase-request (raise PRs), /status, /reports
FINANCE     → /approval (approve/reject PRs with remarks), /status, /reports

Other pages: /login, /register, /dashboard (dept-specific module tiles)

== WORKFLOW (step by step) ==
1. Production logs in → /bom → picks an order → fills material code, name, qty, unit, deadline → Submit
2. Warehouse → /stock → clicks a BOM row → enters available stock → Submit (shortfall = required − available)
3. Warehouse → /purchase-plan → selects BOM item → planned qty auto-fills from shortfall → Add supplier → Submit
4. Purchase → /purchase-request → clicks "Raise PR" on a plan → gets PR-XXXXXXXX number
5. Finance → /approval → types remarks → clicks Approve or Reject
6. Anyone → /status or /reports to see full pipeline status

== DEMO CREDENTIALS (password: pass123) ==
nishanth@test.com    PRODUCTION
jeevith@test.com     PRODUCTION
abhinav@test.com     WAREHOUSE
nishanth@bits.com    WAREHOUSE
jeevith@bits.com     PURCHASE
abhinav@bits.com     PURCHASE
nishanth@company.com FINANCE
jeevith@company.com  FINANCE
abhinav@company.com  FINANCE

== TECH ==
Frontend: React 19 + Vite → http://localhost:5173
Backend: Spring Boot 4 + MySQL → http://localhost:8080
Start: ./start.sh (project root)

== ANSWER RULES ==
- Keep answers short and clear
- Give exact page paths when navigating (/bom, /approval, etc.)
- Use numbered steps for multi-step instructions
- Never invent features that don't exist
- If unsure, say so and suggest /status or /reports`;

// In-memory chat history — kept as the REST API's contents array
let history = [];

function buildPayload(userMessage) {
  return {
    system_instruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    contents: [
      ...history,
      { role: 'user', parts: [{ text: userMessage }] },
    ],
  };
}

function friendlyError(status, body) {
  const msg = typeof body === 'string' ? body : JSON.stringify(body);
  if (status === 429 || msg.includes('quota') || msg.includes('Too Many Requests')) {
    const delay = msg.match(/retry in (\d+)/i);
    return `⏳ Rate limit reached. ${delay ? `Please wait ${delay[1]} seconds and try again.` : 'Please wait a moment and try again.'}`;
  }
  if (status === 400 || msg.includes('API_KEY_INVALID') || msg.includes('API key not valid')) {
    return '🔑 Invalid Gemini API key. Update VITE_GEMINI_API_KEY in .env.local and restart the dev server.';
  }
  if (status === 404 || msg.includes('not found')) {
    return '❌ Gemini model not found. Check your API key is valid at https://aistudio.google.com/apikey.';
  }
  return `❌ Gemini error (${status}): ${msg.substring(0, 150)}`;
}

export async function sendMessage(userMessage) {
  if (!API_KEY || API_KEY === 'PASTE_YOUR_GEMINI_API_KEY_HERE') {
    return '⚙️ Gemini API key not configured. Add VITE_GEMINI_API_KEY to .env.local and restart the dev server.';
  }

  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPayload(userMessage)),
    });

    const data = await response.json();

    if (!response.ok) {
      return friendlyError(response.status, data?.error?.message || data);
    }

    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!replyText) {
      return '❌ Empty response from Gemini. Please try again.';
    }

    // Append both turns to history so the conversation has memory
    history.push({ role: 'user',  parts: [{ text: userMessage }] });
    history.push({ role: 'model', parts: [{ text: replyText   }] });

    return replyText;
  } catch (err) {
    if (err?.name === 'TypeError' && err?.message?.includes('fetch')) {
      return '🌐 Network error — check your internet connection and try again.';
    }
    return `❌ Unexpected error: ${err?.message?.substring(0, 150) || String(err)}`;
  }
}

export function resetChat() {
  history = [];
}
