// Cloudflare Pages "advanced mode" worker. No npm packages, no build step.
// Serves index.html and handles POST /api/submit -> Neon (SQL over HTTPS).

const ALLOWED_CLASSES = ['12 C', '12 F', '12 G', '12 H', '12 I'];

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

// Accepts the plain URL, or text copied from Neon's "psql" tab (psql 'postgresql://...')
function cleanConnectionString(raw) {
  let s = String(raw || '').trim();
  s = s.replace(/^psql\s+/i, '').trim();
  s = s.replace(/^['"]|['"]$/g, '').trim();
  return s;
}

async function neonQuery(connectionString, query, params) {
  const u = new URL(connectionString);
  const hosts = [u.hostname];
  if (u.hostname.includes('-pooler')) hosts.push(u.hostname.replace('-pooler', ''));

  let lastErr;
  for (const host of hosts) {
    const res = await fetch(`https://${host}/sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Neon-Connection-String': connectionString,
      },
      body: JSON.stringify({ query, params }),
    });
    if (res.ok) return;
    lastErr = `HTTP ${res.status} from ${host}: ${(await res.text()).slice(0, 500)}`;
  }
  throw new Error(lastErr);
}

async function handleSubmit(request, env) {
  try {
    const connectionString = cleanConnectionString(env.DATABASE_URL);
    if (!connectionString) {
      console.error('DATABASE_URL is not set');
      return json({ ok: false, error: 'Missing DATABASE_URL secret' }, 500);
    }

    let data;
    try { data = await request.json(); }
    catch { return json({ ok: false, error: 'Invalid JSON body' }, 400); }

    const name = String(data.name || '').trim().slice(0, 200);
    const className = String(data.className || '').trim();
    if (!name || !ALLOWED_CLASSES.includes(className)) {
      return json({ ok: false, error: 'Invalid student name or class' }, 400);
    }

    const score = Math.max(0, Math.min(40, Math.trunc(Number(data.score)) || 0));
    const violations = Math.max(0, Math.trunc(Number(data.violations)) || 0);
    const timeUsed = String(data.timeUsed || '').slice(0, 50);
    const submitReason = String(data.submitReason || 'submitted').slice(0, 50);
    const answersJson = JSON.stringify(data.answers || {});

    await neonQuery(
      connectionString,
      `INSERT INTO exam_submissions
         (student_name, class_name, score, violations, time_used, submit_reason, answers_json)
       VALUES ($1, $2, $3::int, $4::int, $5, $6, $7::jsonb)`,
      [name, className, String(score), String(violations), timeUsed, submitReason, answersJson]
    );

    return json({ ok: true });
  } catch (err) {
    console.error('Neon insert failed:', err && err.message ? err.message : err);
    return json({ ok: false, error: 'Database write failed' }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/submit') {
      if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
      return handleSubmit(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
