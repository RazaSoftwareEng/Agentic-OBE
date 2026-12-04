import 'server-only';
import { getGeminiConfig } from '../settings';
import type { BloomLevel, ExtractedPlan, MappingSuggestion } from '../types';
import { analyzeClo, examWeeks, nlpExtract, suggestMappings } from './nlp';

// ============================================================================
// AI agent layer: Gemini (LLM) when configured, built-in NLP otherwise.
// Every result is a *suggestion* — the teacher reviews and approves it in the UI.
// ============================================================================

const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Calls Gemini and parses its JSON reply. Busy/overloaded responses (429/500/503) are
 * retried, then sent to a lighter fallback model, so a demand spike does not break the planner.
 */
type GeminiPart = { text: string } | { inline_data: { mime_type: string; data: string } };

async function callGemini<T>(prompt: string | GeminiPart[], opts: { budgetMs?: number } = {}): Promise<T> {
  const deadline = Date.now() + (opts.budgetMs ?? 120_000);
  const cfg = await getGeminiConfig();
  if (!cfg) throw new Error('Gemini not configured');
  const models = cfg.model === FALLBACK_MODEL ? [cfg.model, cfg.model] : [cfg.model, cfg.model, FALLBACK_MODEL];
  let lastError = 'Gemini did not answer in time';
  for (let i = 0; i < models.length; i++) {
    if (i > 0) await sleep(i === 1 ? 1500 : 500);
    const remaining = deadline - Date.now();
    if (remaining < 3000) break; // out of time: let the caller fall back to the NLP engine
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(models[i])}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: typeof prompt === 'string' ? [{ text: prompt }] : prompt }],
        generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
      }),
      signal: AbortSignal.timeout(Math.min(90_000, remaining)),
    }).catch((e: Error) => {
      lastError = e.name === 'TimeoutError' ? 'Gemini did not answer in time' : e.message;
      return null;
    });
    if (!res) continue;
    if (res.ok) {
      const data = await res.json();
      const text: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
      return JSON.parse(text.replace(/^```(json)?|```$/g, '').trim()) as T;
    }
    lastError = `Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`;
    if (![429, 500, 503].includes(res.status)) break; // bad key / bad request: retrying will not help
  }
  throw new Error(/HTTP (429|503)|in time/.test(lastError) ? 'Gemini is busy right now (high demand) — please try again in a minute.' : lastError);
}

const BLOOMS: BloomLevel[] = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];

export async function extractPlan(
  text: string,
  opts: { totalWeeks: number; hasLab?: boolean }
): Promise<ExtractedPlan> {
  const fallback = () => nlpExtract(text, opts);
  if (!await getGeminiConfig()) return fallback();

  const { mid, final } = examWeeks(opts.totalWeeks);
  const prompt = `You are an Outcome-Based Education (OBE) academic planning assistant for a university.
Read the course outline below and return ONLY JSON with this exact shape:
{
  "course_title": string, "course_code": string, "credit_hours": number,
  "topics": [{"title": string, "subtopics": string[]}],
  "clos": [{"number": number, "description": string, "bloom_level": "C1"|"C2"|"C3"|"C4"|"C5"|"C6"}],
  "weekly_plan": [{"week": number, "topic": string, "subtopics": string[], "clo_numbers": number[]}]
}
Rules:
- Extract the real topics in the order they appear in the outline. Do not invent unrelated topics.
- Write 3 to 5 CLOs. Each must start with ONE measurable Bloom's taxonomy action verb (never "understand", "know", "learn"), name the content, and be one sentence. Use ascending cognitive levels.${opts.hasLab ? ' Include one CLO for laboratory/practical work.' : ''}
- weekly_plan must have exactly ${opts.totalWeeks} weeks (1..${opts.totalWeeks}). Week ${mid} is "Midterm Examination & Revision" and week ${final} is "Final Examination & Course Review". Spread topics over the other weeks in a logical teaching order.
- clo_numbers lists the CLOs each week's topic contributes to.

COURSE OUTLINE:
"""
${text.slice(0, 20000)}
"""`;

  try {
    const r = await callGemini<Omit<ExtractedPlan, 'engine'>>(prompt);
    if (!Array.isArray(r.topics) || !Array.isArray(r.clos) || !Array.isArray(r.weekly_plan) || !r.clos.length) {
      throw new Error('Incomplete response');
    }
    const clos = r.clos.map((c, i) => ({
      number: i + 1,
      description: String(c.description),
      bloom_level: BLOOMS.includes(c.bloom_level) ? c.bloom_level : analyzeClo(String(c.description)).level ?? 'C2',
    }));
    const weekly = Array.from({ length: opts.totalWeeks }, (_, i) => {
      const w = r.weekly_plan.find((x) => Number(x.week) === i + 1);
      return {
        week: i + 1,
        topic: w?.topic ? String(w.topic) : 'Revision / Problem solving',
        subtopics: Array.isArray(w?.subtopics) ? w!.subtopics.map(String) : [],
        clo_numbers: Array.isArray(w?.clo_numbers) ? w!.clo_numbers.map(Number).filter((n) => n >= 1 && n <= clos.length) : [],
      };
    });
    return {
      course_title: String(r.course_title ?? ''),
      course_code: String(r.course_code ?? ''),
      credit_hours: Number(r.credit_hours) || 3,
      topics: r.topics.map((t) => ({ title: String(t.title), subtopics: (t.subtopics ?? []).map(String) })),
      clos,
      weekly_plan: weekly,
      engine: 'gemini',
    };
  } catch (e) {
    const plan = fallback();
    plan.notes = `Gemini request failed (${(e as Error).message.slice(0, 120)}); used the built-in NLP engine instead.`;
    return plan;
  }
}

export async function suggestCloPloMappings(
  clos: Array<{ id: number; number: number; description: string; bloom_level: BloomLevel }>,
  plos: Array<{ id: number; number: number; title: string; description: string }>,
  opts: { budgetMs?: number } = {}
): Promise<{ suggestions: MappingSuggestion[]; engine: 'gemini' | 'nlp'; notes?: string }> {
  const nlp = () => suggestMappings(clos, plos);
  if (!await getGeminiConfig()) return { suggestions: nlp(), engine: 'nlp' };

  const prompt = `You are an OBE accreditation expert. Map each Course Learning Outcome (CLO) to the Program Learning Outcomes (PLOs) it genuinely contributes to.
Return ONLY JSON: {"mappings":[{"clo":number,"plo":number,"weight":1|2|3,"rationale":string}]}
weight: 3 = strong/primary, 2 = moderate, 1 = slight. Map each CLO to 1-3 PLOs; exactly one should be weight 3. Keep rationale under 20 words.

CLOs:
${clos.map((c) => `CLO${c.number} (${c.bloom_level}): ${c.description}`).join('\n')}

PLOs:
${plos.map((p) => `PLO${p.number} ${p.title}: ${p.description}`).join('\n')}`;
  try {
    const r = await callGemini<{ mappings: Array<{ clo: number; plo: number; weight: number; rationale: string }> }>(prompt, opts);
    const suggestions: MappingSuggestion[] = [];
    for (const m of r.mappings ?? []) {
      const clo = clos.find((c) => c.number === Number(m.clo));
      const plo = plos.find((p) => p.number === Number(m.plo));
      const w = Number(m.weight);
      if (clo && plo && [1, 2, 3].includes(w)) {
        suggestions.push({ clo_id: clo.id, plo_id: plo.id, weight: w as 1 | 2 | 3, rationale: String(m.rationale ?? '') });
      }
    }
    if (!suggestions.length) throw new Error('No valid mappings returned');
    return { suggestions, engine: 'gemini' };
  } catch (e) {
    return { suggestions: nlp(), engine: 'nlp', notes: `Gemini failed (${(e as Error).message.slice(0, 100)}); used NLP engine.` };
  }
}

/** Quick live check of the configured key + model (used by Settings → Test connection). */
export async function pingGemini(): Promise<{ ok: true; model: string; ms: number } | { ok: false; model?: string; error: string }> {
  const cfg = await getGeminiConfig();
  if (!cfg) return { ok: false, error: 'No Gemini API key is configured.' };
  const started = Date.now();
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the single word OK.' }] }], generationConfig: { maxOutputTokens: 5 } }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      const body = await res.text();
      const reason =
        res.status === 400 && /API key not valid|API_KEY_INVALID/i.test(body) ? 'The API key is not valid.'
        : res.status === 403 ? 'The key is not allowed to use the Gemini API (check restrictions in Google AI Studio / Cloud Console).'
        : res.status === 404 ? `Model "${cfg.model}" is not available for this key — try gemini-3.5-flash.`
        : res.status === 429 ? 'Quota or rate limit reached for this key — wait a minute or check your plan.'
        : `Gemini returned HTTP ${res.status}.`;
      return { ok: false, model: cfg.model, error: reason };
    }
    return { ok: true, model: cfg.model, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, model: cfg.model, error: (e as Error).name === 'TimeoutError' ? 'Gemini did not respond in 20 s.' : `Could not reach Gemini: ${(e as Error).message}` };
  }
}

/** Draft a full course outline from just a title (Gemini only). The teacher reviews it before extraction. */
export async function generateOutline(input: {
  title: string;
  code?: string;
  creditHours?: number;
  labCreditHours?: number;
  totalWeeks?: number;
  level?: string;
  notes?: string;
}): Promise<string> {
  if (!(await getGeminiConfig())) throw new Error('Outline generation needs a Gemini API key — add it in Settings → AI Engine.');
  const weeks = input.totalWeeks || 16;
  const { mid, final } = examWeeks(weeks);
  const credits = `${input.creditHours ?? 3}${input.labCreditHours ? ` (${input.creditHours ?? 3},${input.labCreditHours} lab)` : ''}`;
  const prompt = `You are a university curriculum designer writing an Outcome-Based Education (OBE) course outline
in the style used by Pakistani universities (HEC curriculum format).

Course title: ${input.title}
${input.code ? `Course code: ${input.code}\n` : ''}Credit hours: ${credits}
Semester length: ${weeks} weeks (mid-term exam in week ${mid}, final exam in week ${final})
${input.level ? `Level / program: ${input.level}\n` : ''}${input.notes ? `Teacher's notes: ${input.notes}\n` : ''}
Write the outline as plain text (no markdown symbols like ** or #) with exactly these sections:
Course Code: ...
Course Title: ...
Credit Hours: ...
Prerequisites: ...
Course Description: (3-4 sentences)
Course Learning Outcomes:
CLO1: <measurable outcome starting with a Bloom's verb> (Bloom level C1-C6)
... 4 to 6 CLOs covering a range of Bloom levels
Course Contents:
1. Topic: subtopic, subtopic, subtopic
... 10 to 14 numbered topics in teaching order, enough for ${weeks - 2} teaching weeks
${input.labCreditHours ? 'Lab Contents:\n1. Lab: ...\n... 10 to 12 labs aligned with the theory topics\n' : ''}Recommended Books:
1. ... (2-3 standard textbooks with authors and edition)

Return ONLY JSON: {"outline": "<the full outline text with \n line breaks>"}`;
  const out = await callGemini<{ outline?: string }>(prompt);
  const text = (out.outline ?? '').replace(/\*\*/g, '').trim();
  if (text.length < 100) throw new Error('Gemini returned an empty outline — please try again.');
  return text;
}

/**
 * Read a course outline from photos / scans (JPG, PNG, WEBP, or a PDF without a text layer)
 * with Gemini's vision model. Returns the outline as plain text for the normal extraction step.
 */
export async function transcribeOutline(docs: Array<{ mimeType: string; data: Buffer }>): Promise<string> {
  if (!(await getGeminiConfig())) {
    throw new Error('Reading images or scanned PDFs needs a Gemini API key (Settings → AI Engine). Without it, upload a text PDF/DOCX or paste the outline.');
  }
  const parts: GeminiPart[] = [
    {
      text: `These ${docs.length > 1 ? `${docs.length} images are pages` : 'file is'} of a university course outline (possibly a photo or scan).
Transcribe the outline faithfully as plain text, in reading order, keeping headings, numbering, topic lists,
CLOs, credit hours, week numbers and book names. Fix obvious OCR errors, but do not invent content.
If a page is not part of a course outline, skip it.
Return ONLY JSON: {"text": "<the transcribed outline with \n line breaks>"}`,
    },
    ...docs.map((d) => ({ inline_data: { mime_type: d.mimeType, data: d.data.toString('base64') } })),
  ];
  const out = await callGemini<{ text?: string }>(parts, { budgetMs: 100_000 });
  const text = (out.text ?? '').trim();
  if (text.length < 30) throw new Error('No outline text could be read from the file — try a clearer photo or a higher-resolution scan.');
  return text;
}
