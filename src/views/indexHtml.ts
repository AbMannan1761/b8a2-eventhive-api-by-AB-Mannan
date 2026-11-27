export const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>EventHive API — Index & Live Explorer</title>
  <style>
    :root {
      --bg: #0f172a;
      --card: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --green: #22c55e;
      --amber: #f59e0b;
      --purple: #a855f7;
      --red: #ef4444;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding: 2rem 1rem 4rem;
    }
    .container { max-width: 960px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
      gap: 1rem; border-bottom: 1px solid var(--border); padding-bottom: 1.25rem; margin-bottom: 1.5rem;
    }
    h1 { font-size: 1.75rem; font-weight: 700; }
    .badge {
      display: inline-flex; align-items: center; gap: 0.4rem;
      background: rgba(34, 197, 94, 0.15); color: var(--green);
      border: 1px solid rgba(34, 197, 94, 0.35);
      padding: 0.35rem 0.75rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); }
    .subtitle { color: var(--muted); margin-bottom: 1.5rem; font-size: 0.95rem; }
    .grid { display: grid; grid-template-columns: 1fr; gap: 1.25rem; }
    @media (min-width: 820px) { .grid { grid-template-columns: 1.15fr 0.85fr; align-items: start; } }
    .card {
      background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem;
    }
    .group-title {
      font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.08em;
      color: var(--accent); margin: 1rem 0 0.5rem; font-weight: 700;
    }
    .group-title:first-child { margin-top: 0; }
    .endpoint {
      display: flex; align-items: center; justify-content: space-between; gap: 0.6rem;
      padding: 0.6rem 0.75rem; border: 1px solid var(--border); border-radius: 8px;
      margin-bottom: 0.5rem; cursor: pointer; transition: border-color 0.15s, background 0.15s;
    }
    .endpoint:hover { border-color: var(--accent); background: rgba(56, 189, 248, 0.06); }
    .ep-left { display: flex; align-items: center; gap: 0.6rem; min-width: 0; }
    .method {
      font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.45rem; border-radius: 5px;
      min-width: 56px; text-align: center;
    }
    .GET { background: rgba(56, 189, 248, 0.18); color: var(--accent); }
    .POST { background: rgba(34, 197, 94, 0.18); color: var(--green); }
    .PATCH { background: rgba(245, 158, 11, 0.18); color: var(--amber); }
    .DELETE { background: rgba(239, 68, 68, 0.18); color: var(--red); }
    .path { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85rem; }
    .access { font-size: 0.75rem; color: var(--muted); white-space: nowrap; }
    label { display: block; font-size: 0.8rem; color: var(--muted); margin: 0.75rem 0 0.3rem; }
    input, textarea, select {
      width: 100%; background: var(--bg); color: var(--text);
      border: 1px solid var(--border); border-radius: 8px; padding: 0.55rem 0.7rem;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem;
    }
    textarea { min-height: 120px; resize: vertical; }
    button {
      margin-top: 0.9rem; width: 100%; padding: 0.65rem; border: none; border-radius: 8px;
      background: var(--accent); color: #0f172a; font-weight: 700; cursor: pointer; font-size: 0.9rem;
    }
    button:hover { opacity: 0.92; }
    pre {
      margin-top: 0.75rem; background: var(--bg); border: 1px solid var(--border);
      border-radius: 8px; padding: 0.85rem; overflow-x: auto; font-size: 0.8rem;
      max-height: 320px; color: #e2e8f0;
    }
    .status-line { font-size: 0.8rem; color: var(--muted); margin-top: 0.75rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <h1>EventHive API</h1>
        <p class="subtitle">Event &amp; Ticket Booking Platform — Express 5 + TypeScript + PostgreSQL</p>
      </div>
      <span class="badge"><span class="dot"></span> API Running</span>
    </header>

    <div class="grid">
      <div class="card">
        <div class="group-title">Authentication</div>
        <div class="endpoint" onclick="selectEndpoint('POST','/api/v1/auth/signup',false,{name:'Sarah Connor',email:'sarah@eventhive.com',password:'securePassword123',role:'organizer'})">
          <div class="ep-left"><span class="method POST">POST</span><span class="path">/api/v1/auth/signup</span></div>
          <span class="access">Public</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('POST','/api/v1/auth/login',false,{email:'sarah@eventhive.com',password:'securePassword123'})">
          <div class="ep-left"><span class="method POST">POST</span><span class="path">/api/v1/auth/login</span></div>
          <span class="access">Public</span>
        </div>

        <div class="group-title">Events</div>
        <div class="endpoint" onclick="selectEndpoint('POST','/api/v1/events',true,{title:'TypeScript Masterclass',description:'Enterprise TS patterns',category:'tech',date:'2026-12-20T10:00:00.000Z',location:'Dhaka Tech Hub',total_seats:50,price:1500})">
          <div class="ep-left"><span class="method POST">POST</span><span class="path">/api/v1/events</span></div>
          <span class="access">Organizer</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('GET','/api/v1/events',false,null)">
          <div class="ep-left"><span class="method GET">GET</span><span class="path">/api/v1/events</span></div>
          <span class="access">Public</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('GET','/api/v1/events/1',false,null)">
          <div class="ep-left"><span class="method GET">GET</span><span class="path">/api/v1/events/:id</span></div>
          <span class="access">Public</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('PATCH','/api/v1/events/1',true,{title:'Updated Event',total_seats:60})">
          <div class="ep-left"><span class="method PATCH">PATCH</span><span class="path">/api/v1/events/:id</span></div>
          <span class="access">Owner</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('DELETE','/api/v1/events/1',true,null)">
          <div class="ep-left"><span class="method DELETE">DELETE</span><span class="path">/api/v1/events/:id</span></div>
          <span class="access">Owner</span>
        </div>

        <div class="group-title">Bookings</div>
        <div class="endpoint" onclick="selectEndpoint('POST','/api/v1/bookings',true,{event_id:1,tickets_booked:2})">
          <div class="ep-left"><span class="method POST">POST</span><span class="path">/api/v1/bookings</span></div>
          <span class="access">Auth</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('GET','/api/v1/bookings',true,null)">
          <div class="ep-left"><span class="method GET">GET</span><span class="path">/api/v1/bookings</span></div>
          <span class="access">Auth</span>
        </div>
        <div class="endpoint" onclick="selectEndpoint('PATCH','/api/v1/bookings/1/cancel',true,null)">
          <div class="ep-left"><span class="method PATCH">PATCH</span><span class="path">/api/v1/bookings/:id/cancel</span></div>
          <span class="access">Owner</span>
        </div>
      </div>

      <div class="card">
        <div class="group-title" style="margin-top:0">Live Request Tester</div>
        <label>Method &amp; Path</label>
        <div style="display:flex;gap:0.5rem">
          <select id="method" style="width:110px">
            <option>GET</option><option>POST</option><option>PATCH</option><option>DELETE</option>
          </select>
          <input id="path" value="/api/v1/events" />
        </div>
        <label>Bearer Token (auto-saved on Login)</label>
        <input id="token" placeholder="Optional JWT token" />
        <label>JSON Body</label>
        <textarea id="body" placeholder="{}"></textarea>
        <button onclick="sendRequest()">Send Request</button>
        <div class="status-line" id="status">Click any endpoint on the left or press Send Request.</div>
        <pre id="response">{}</pre>
      </div>
    </div>
  </div>

  <script>
    function selectEndpoint(method, path, needsAuth, bodyObj) {
      document.getElementById('method').value = method;
      document.getElementById('path').value = path;
      document.getElementById('body').value = bodyObj ? JSON.stringify(bodyObj, null, 2) : '';
      if (!needsAuth) return;
      const saved = localStorage.getItem('eventhive_token');
      if (saved && !document.getElementById('token').value) {
        document.getElementById('token').value = saved;
      }
    }

    async function sendRequest() {
      const method = document.getElementById('method').value;
      const path = document.getElementById('path').value.trim();
      const token = document.getElementById('token').value.trim();
      const rawBody = document.getElementById('body').value.trim();
      const headers = {};
      if (token) headers['Authorization'] = 'Bearer ' + token;
      const options = { method, headers };
      if (method !== 'GET' && method !== 'DELETE' && rawBody) {
        headers['Content-Type'] = 'application/json';
        options.body = rawBody;
      }
      document.getElementById('status').textContent = 'Sending ' + method + ' ' + path + '...';
      try {
        const res = await fetch(path, options);
        const data = await res.json();
        document.getElementById('status').textContent = 'Status: ' + res.status + ' ' + res.statusText;
        document.getElementById('response').textContent = JSON.stringify(data, null, 2);
        if (path.includes('/auth/login') && data?.data?.token) {
          localStorage.setItem('eventhive_token', data.data.token);
          document.getElementById('token').value = data.data.token;
        }
      } catch (err) {
        document.getElementById('status').textContent = 'Request failed';
        document.getElementById('response').textContent = String(err);
      }
    }
  </script>
</body>
</html>`;
