const express = require('express');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const CC_BASE_URL = process.env.CC_BASE_URL || 'https://computecommunity.com/sundai-server/v1';
const CC_MODEL = process.env.CC_MODEL || 'MiniMaxAI/MiniMax-M2.5';
const CC_API_KEY = process.env.CC_API_KEY;

function esc(s='') {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

app.get('/', (req, res) => {
  res.send(`<!doctype html>
  <html><head><meta charset="utf-8"><title>LoopBreaker</title>
  <style>body{font-family:system-ui;max-width:860px;margin:2rem auto;padding:0 1rem}textarea{width:100%;min-height:180px}button{padding:.6rem 1rem}pre{background:#111;color:#eee;padding:1rem;border-radius:8px;white-space:pre-wrap}</style>
  </head><body>
  <h1>LoopBreaker</h1>
  <p>Paste an agent failure loop log. Get a concrete <b>Stop / Retry / Escalate</b> decision with rationale and immediate actions.</p>
  <form method="post" action="/analyze">
    <textarea name="logText" placeholder="Paste run logs, errors, retries, and impact context..."></textarea>
    <p><button type="submit">Analyze with AI</button></p>
  </form>
  </body></html>`);
});

app.post('/analyze', async (req, res) => {
  const logText = (req.body.logText || '').trim();
  if (!logText) return res.status(400).send('Missing log text');
  if (!CC_API_KEY) return res.status(500).send('Server missing CC_API_KEY');

  try {
    const prompt = `You are an incident commander for autonomous agent systems.\nGiven this log, output:\n1) final_decision: STOP or RETRY or ESCALATE\n2) confidence (0-100)\n3) top 3 reasons\n4) 30-minute action plan\n5) one rollback command placeholder\nKeep concise and operational.\n\nLOG:\n${logText}`;

    const apiResp = await fetch(`${CC_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CC_API_KEY}`
      },
      body: JSON.stringify({
        model: CC_MODEL,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await apiResp.json();
    if (!apiResp.ok) {
      return res.status(apiResp.status).send(`<pre>${esc(JSON.stringify(data, null, 2))}</pre>`);
    }

    const answer = data?.choices?.[0]?.message?.content || 'No response text.';
    res.send(`<!doctype html><html><head><meta charset="utf-8"><title>LoopBreaker Result</title><style>body{font-family:system-ui;max-width:860px;margin:2rem auto;padding:0 1rem}pre{background:#111;color:#eee;padding:1rem;border-radius:8px;white-space:pre-wrap}</style></head><body><h1>LoopBreaker Result</h1><a href="/">← New analysis</a><pre>${esc(answer)}</pre></body></html>`);
  } catch (e) {
    res.status(500).send(`AI request failed: ${esc(e.message)}`);
  }
});

app.listen(PORT, () => {
  console.log(`LoopBreaker listening on :${PORT}`);
});
