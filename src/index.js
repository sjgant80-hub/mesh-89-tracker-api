// mesh-89-tracker-api · HTTP proxy in front of the mesh-89-tracker SDK.
// Endpoints: GET /identity · POST /offer · POST /answer · GET /peers · GET /health

import http from 'node:http';
import {
  generateIdentity,
  exportIdentity,
  encodeSignal,
  decodeSignal,
  FIB,
  MILE_MEANINGS,
  nextFib
} from '@ai-native-solutions/mesh-89-tracker-sdk';

const PORT = Number(process.env.PORT || 8089);

const state = {
  identity: null,
  peers: new Map()
};

async function ensureIdentity() {
  if (state.identity) return state.identity;
  const ident = await generateIdentity();
  state.identity = await exportIdentity(ident);
  return state.identity;
}

function json(res, code, body) {
  res.writeHead(code, {
    'content-type': 'application/json',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type'
  });
  res.end(JSON.stringify(body, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return json(res, 204, {});
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;

  try {
    if (path === '/health') {
      return json(res, 200, { status: 'ok', service: 'mesh-89-tracker-api', version: '1.0.0' });
    }

    if (path === '/identity' && req.method === 'GET') {
      const ident = await ensureIdentity();
      return json(res, 200, { did: ident.id, pubkey: ident.publicKeyB64, algo: ident.algo });
    }

    if (path === '/identity' && req.method === 'POST') {
      // Force rotation.
      state.identity = null;
      const ident = await ensureIdentity();
      return json(res, 200, { did: ident.id, pubkey: ident.publicKeyB64, algo: ident.algo, rotated: true });
    }

    if (path === '/offer' && req.method === 'POST') {
      const body = await readBody(req);
      const ident = await ensureIdentity();
      const peerId = body.peer_id || 'peer-' + Math.random().toString(36).slice(2, 10);
      const payload = {
        type: 'offer',
        from: ident.id,
        pub: ident.publicKeyB64,
        sdp: { type: 'offer', sdp: 'v=0\r\no=- 0 0 IN IP4 0.0.0.0\r\ns=-\r\n' }
      };
      const bundle = encodeSignal(payload);
      state.peers.set(peerId, { peerId, state: 'connecting', latency: null, addedAt: Date.now(), remotePub: null });
      return json(res, 200, { offer_bundle: bundle, peer_id: peerId });
    }

    if (path === '/answer' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body.bundle) return json(res, 400, { error: 'missing bundle' });
      const ident = await ensureIdentity();
      const decoded = decodeSignal(body.bundle);
      if (decoded.type !== 'offer') return json(res, 400, { error: 'not an offer' });
      const peerId = decoded.from || ('peer-' + Math.random().toString(36).slice(2, 10));
      const answer = {
        type: 'answer',
        from: ident.id,
        pub: ident.publicKeyB64,
        sdp: { type: 'answer', sdp: 'v=0\r\no=- 0 0 IN IP4 0.0.0.0\r\ns=-\r\n' }
      };
      state.peers.set(peerId, { peerId, state: 'connecting', latency: null, addedAt: Date.now(), remotePub: decoded.pub });
      return json(res, 200, { answer: encodeSignal(answer), peer_id: peerId });
    }

    if (path === '/peers' && req.method === 'GET') {
      const peers = Array.from(state.peers.values()).map((p) => ({
        peer_id: p.peerId,
        state: p.state,
        latency_ms: p.latency,
        added_at: new Date(p.addedAt).toISOString()
      }));
      const connected = peers.filter((p) => p.state === 'connected').length + (state.identity ? 1 : 0);
      return json(res, 200, {
        peers,
        latency: peers.reduce((acc, p) => { if (p.latency_ms != null) acc[p.peer_id] = p.latency_ms; return acc; }, {}),
        connected_count: connected,
        next_milestone: nextFib(connected),
        target: 89
      });
    }

    if (path === '/milestones' && req.method === 'GET') {
      return json(res, 200, { target: 89, milestones: FIB.map((n) => ({ n, meaning: MILE_MEANINGS[n] })) });
    }

    if (path === '/') {
      return json(res, 200, {
        service: 'mesh-89-tracker-api',
        version: '1.0.0',
        endpoints: ['/health', '/identity', '/offer', '/answer', '/peers', '/milestones']
      });
    }

    json(res, 404, { error: 'not found' });
  } catch (e) {
    console.error('[api] error:', e);
    json(res, 500, { error: e.message });
  }
});

server.listen(PORT, () => {
  console.log(`[mesh-89-tracker-api] listening on :${PORT}`);
});
