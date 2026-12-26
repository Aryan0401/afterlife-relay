fetch('/api/status').then(r => r.json()).then(data => {
  document.getElementById('session-line').textContent = `Runner: ${data.runner} // Clearance: ${data.clearance} // Relay: ${data.relay}`;
}).catch(() => {
  document.getElementById('session-line').textContent = 'Session handshake failed.';
});
