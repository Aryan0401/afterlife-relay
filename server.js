const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const FLAG = process.env.FLAG || 'OWASP{prototype_pollution_burns_the_blackwall}';

app.disable('x-powered-by');
// Render terminates HTTPS at its proxy; trust it so secure cookies work in production.
if (process.env.RENDER) app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
app.use(session({
  name: 'afterlife.sid',
  secret: process.env.SESSION_SECRET || 'neon-rain-is-not-a-security-control',
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.RENDER ? 'auto' : false, maxAge: 60 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, 'public')));

// Every visitor receives a low-privilege runner session.
app.use((req, _res, next) => {
  if (!req.session.runner) req.session.runner = 'unknown-runner';
  next();
});

app.get('/api/status', (req, res) => {
  res.json({ runner: req.session.runner, clearance: req.session.isAdmin ? 'BLACKWALL' : 'STREET', relay: 'unstable' });
});

// The relay's legacy preference merger is intentionally vulnerable.
// A source-map breadcrumb points challengers here; do not expose this code in production.
function deepMerge(target, source) {
  for (const key of Object.keys(source || {})) {
    const value = source[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== 'object') target[key] = {};
      deepMerge(target[key], value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

app.post('/api/relay/merge', (req, res) => {
  if (req.get('X-Relay-Mode') !== 'nightshift') {
    return res.status(403).json({ error: 'Relay locked. Nightshift handshake required.' });
  }
  req.session.preferences ||= {};
  deepMerge(req.session.preferences, req.body || {});
  res.json({ ok: true, message: 'Preferences synchronized.', preferences: req.session.preferences });
});

app.get('/ops/blackwall', (req, res) => {
  if (!req.session.isAdmin) {
    return res.status(403).send('BLACKWALL ACCESS DENIED // Clearance insufficient.');
  }
  res.json({
    status: 'BREACH CONFIRMED',
    operator: 'LUCY',
    payload: FLAG,
    message: 'You crossed the Blackwall. Do not stay connected.'
  });
});

app.get('/health', (_req, res) => res.json({ status: 'online', service: 'afterlife-relay' }));

app.listen(PORT, '0.0.0.0', () => console.log(`Afterlife Relay listening on ${PORT}`));
