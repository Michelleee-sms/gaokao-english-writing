// Cloudflare Worker: serverless proxy for Moonshot/Kimi essay grading.
// The API key lives ONLY here as a Worker secret (MOONSHOT_API_KEY), never in client code.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const SYSTEM = `You are an expert Beijing Gaokao (高考) English writing examiner. Grade the student's essay strictly but fairly against the official rubric and the specific task prompt. Be accurate and calibrated: excellent essays earn high scores, weak essays earn low scores. Do not inflate or deflate.

Return ONLY a single JSON object (no markdown, no prose) with this exact shape:
{
  "criteria": { "<criterion name>": <number>, ... },
  "content": <number>, "language": <number>, "structure": <number>,
  "grammar": [ { "original": "<exact substring from essay>", "correction": "<corrected text>", "explanation": "<brief Chinese explanation>" } ],
  "strengths": ["<short point>", ...],
  "improvements": ["<short actionable point>", ...]
}

Rules:
- For PRACTICE mode fill "criteria" using exactly the criterion names given; leave content/language/structure as 0.
- For TEST mode fill content (max 8), language (max 8), structure (max 4); leave "criteria" as {}.
- Each criterion score must be a number between 0 and that criterion's max, in steps of 0.5.
- "grammar": list only genuine errors. "original" must be an exact verbatim substring of the essay. Give a concrete corrected replacement. If there are no real errors, return an empty array. Do not invent errors and do not flag correct text.
- "strengths" and "improvements": 2-4 concise items each, in Chinese, specific to this essay.`;

function buildUserPrompt(body) {
  const lines = [];
  lines.push(`MODE: ${body.mode === 'practice' ? 'PRACTICE' : 'TEST'}`);
  lines.push(`TASK TITLE: ${body.taskTitle || ''}`);
  lines.push(`TASK PROMPT: ${body.taskPrompt || ''}`);
  if (body.mode === 'practice' && Array.isArray(body.criteria)) {
    const crit = body.criteria.map(c => `${c.name} (max ${c.score})`).join('; ');
    lines.push(`SCORING CRITERIA: ${crit}`);
    lines.push('NOTE: If a criterion is "书写 Handwriting" and the essay was typed (no photo), award full marks for it.');
  } else {
    lines.push('TEST rubric: Content /8 (covers all required points, relevant detail), Language /8 (accuracy, vocabulary range, sentence variety), Structure /4 (organization, cohesion, appropriate format).');
  }
  lines.push(`WORD COUNT: ${body.wordCount}`);
  lines.push('ESSAY:');
  lines.push(body.content || '');
  return lines.join('\n');
}

function extractJSON(text) {
  if (!text) return null;
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try { return JSON.parse(t.slice(start, end + 1)); } catch (e) { return null; }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...CORS, 'Content-Type': 'application/json' } });
    }
    if (!env.MOONSHOT_API_KEY) {
      return new Response(JSON.stringify({ error: 'MOONSHOT_API_KEY secret is not set on the Worker' }), { status: 500, headers: { ...CORS, 'Content-Type': 'application/json' } });
    }

    let body;
    try { body = await request.json(); } catch (e) {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400, headers: { ...CORS, 'Content-Type': 'application/json' } });
    }
    if (!body || typeof body.content !== 'string' || !body.content.trim()) {
      return new Response(JSON.stringify({ error: 'Missing essay content' }), { status: 400, headers: { ...CORS, 'Content-Type': 'application/json' } });
    }

    try {
      const resp = await fetch('https://api.moonshot.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.MOONSHOT_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'moonshot-v1-8k',
          temperature: 0.3,
          messages: [
            { role: 'system', content: SYSTEM },
            { role: 'user', content: buildUserPrompt(body) },
          ],
        }),
      });

      if (!resp.ok) {
        const detail = await resp.text();
        return new Response(JSON.stringify({ error: `Moonshot error ${resp.status}`, detail }), { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } });
      }

      const data = await resp.json();
      const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      const parsed = extractJSON(text);
      if (!parsed) {
        return new Response(JSON.stringify({ error: 'Could not parse model JSON', raw: text }), { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify(parsed), { status: 200, headers: { ...CORS, 'Content-Type': 'application/json' } });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Upstream request failed', detail: String(e) }), { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } });
    }
  },
};
