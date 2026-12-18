import { neon } from '@neondatabase/serverless';

export async function onRequestPost(context) {
  try {
    if (!context.env.DATABASE_URL) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing DATABASE_URL secret' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sql = neon(context.env.DATABASE_URL);
    const data = await context.request.json();

    const name = String(data.name || '').trim();
    const className = String(data.className || '').trim();
    const allowedClasses = ['12 C', '12 F', '12 G', '12 H', '12 I'];

    if (!name || !allowedClasses.includes(className)) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid student name or class' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const score = Math.max(0, Math.min(40, Number(data.score) || 0));
    const violations = Math.max(0, Number(data.violations) || 0);
    const timeUsed = String(data.timeUsed || '');
    const submitReason = String(data.submitReason || 'submitted');
    const answersJson = JSON.stringify(data.answers || {});

    await sql`
      INSERT INTO exam_submissions (
        student_name, class_name, score, violations, time_used, submit_reason, answers_json
      ) VALUES (
        ${name}, ${className}, ${score}, ${violations}, ${timeUsed}, ${submitReason}, ${answersJson}::jsonb
      )
    `;

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: 'Database write failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
