require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());

// ── Gemini API proxy ──────────────────────────────────────────────────────────
app.post('/api/gemini', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'prompt requerido' });
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  };

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(response.status).json({ error: err });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Serve standalone HTML ─────────────────────────────────────────────────────
app.get('/standalone', (_req, res) => {
  res.sendFile(path.join(__dirname, 'lca-studio.html'));
});

// ── Serve React build ─────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'build')));
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || (process.env.NODE_ENV === 'production' ? 3000 : 3001);
app.listen(PORT, () => {
  console.log(`\n  LCA Studio corriendo en http://localhost:${PORT}\n`);
});
