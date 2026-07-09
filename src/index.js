// mesh-89-tracker-api · Express HTTP wrapper around mesh-89-tracker-sdk · MIT · AI-Native Solutions
import express from 'express';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ ok: true, tool: 'mesh-89-tracker', version: '1.0.0' }));

app.post('/log', async (req, res) => {
  try {
    const { log } = await import('@ai-native-solutions/mesh-89-tracker-sdk');
    const out = typeof log === 'function' ? await log(req.body) : { error: 'log not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/escapeHtml', async (req, res) => {
  try {
    const { escapeHtml } = await import('@ai-native-solutions/mesh-89-tracker-sdk');
    const out = typeof escapeHtml === 'function' ? await escapeHtml(req.body) : { error: 'escapeHtml not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/openDB', async (req, res) => {
  try {
    const { openDB } = await import('@ai-native-solutions/mesh-89-tracker-sdk');
    const out = typeof openDB === 'function' ? await openDB(req.body) : { error: 'openDB not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/idbGet', async (req, res) => {
  try {
    const { idbGet } = await import('@ai-native-solutions/mesh-89-tracker-sdk');
    const out = typeof idbGet === 'function' ? await idbGet(req.body) : { error: 'idbGet not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/idbSet', async (req, res) => {
  try {
    const { idbSet } = await import('@ai-native-solutions/mesh-89-tracker-sdk');
    const out = typeof idbSet === 'function' ? await idbSet(req.body) : { error: 'idbSet not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/idbGetAll', async (req, res) => {
  try {
    const { idbGetAll } = await import('@ai-native-solutions/mesh-89-tracker-sdk');
    const out = typeof idbGetAll === 'function' ? await idbGetAll(req.body) : { error: 'idbGetAll not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('mesh-89-tracker-api listening on :' + PORT));
