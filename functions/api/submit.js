import { neon } from '@neondatabase/serverless';

const ALLOWED_CLASSES = ['12 C', '12 F', '12 G', '12 H', '12 I'];

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function onRequestPost(context) {
  try {
    const dbUrl = context.env.DATABASE_URL;
    if (!dbUrl) {
      console.error('DATABASE_URL is not set for this environment (Production vs Preview?)');
      return json({ ok: false, error: 'Missing DATABASE_URL secret' }, 500);
    }

    let data;
    try {
      data = await context.request.json();
    } catch {
      return json({ ok: false, error: 'Invalid JSON body' }, 400);
    }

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

    const sql = neon(dbUrl);
    await sql`
      INSERT INTO exam_submissions (
        student_name, class_name, score, violations, time_used, submit_reason, answers_json
      ) VALUES (
        ${name}, ${className}, ${score}, ${violations}, ${timeUsed}, ${submitReason}, ${answersJson}::jsonb
      )
    `;

    return json({ ok: true });
  } catch (err) {
    // Full error goes to Cloudflare logs (Pages > project > Functions > Real-time logs)
    console.error('Neon insert failed:', err && err.message ? err.message : err);
    return json({ ok: false, error: 'Database write failed' }, 500);
  }
}

// Any other method (GET etc.) -> clear 405 instead of silently serving the page
export async function onRequest() {
  return json({ ok: false, error: 'Method not allowed' }, 405);
}
