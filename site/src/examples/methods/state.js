// <button id="empty">No rows</button>
// <button id="error">An unknown column</button>
// <button id="waiting">A server that never answers</button>
// <button id="drawn">The rows again</button>
// <output id="state"></output>
chart.on('state', ({ state }) => {
  document.getElementById('state').value = state
})

const changes = {
  empty: { data: [], spec },
  error: { data, spec: { ...spec, y: [{ field: 'cup' }] } },
  waiting: { data: { capabilities: {}, read: () => new Promise(() => {}) }, spec },
  drawn: { data, spec },
}

for (const [id, change] of Object.entries(changes)) {
  document.getElementById(id).onclick = () => chart.update(change)
}
