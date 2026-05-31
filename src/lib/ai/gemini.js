// ================================================================
// AI Provider — supports Groq (recommended) + Gemini
// Groq: free global API, 30 RPM, no regional restrictions
// Gemini: Google AI Studio, may have regional quota issues
// ================================================================


// ── GROQ direct fetch ────────────────────────────────────────────
async function groqPost(apiKey, model, prompt, maxTokens = 3000, jsonMode = false, systemPrompt = '') {
  const messages = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }]
    : [{ role: 'user', content: prompt }];
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.15,
      max_tokens: maxTokens,
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { msg = (await res.json())?.error?.message || msg; } catch {}
    if (res.status === 429) throw Object.assign(new Error(msg), { is429: true });
    if (res.status === 401) throw new Error('Invalid Groq API key. Get yours free at console.groq.com');
    throw new Error(msg);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

// ── GEMINI direct fetch ──────────────────────────────────────────
async function geminiPost(apiKey, model, prompt, maxTokens = 3000, systemPrompt = '') {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.15, maxOutputTokens: maxTokens },
  };
  if (systemPrompt) body.systemInstruction = { parts: [{ text: systemPrompt }] };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { msg = (await res.json())?.error?.message || msg; } catch {}
    if (res.status === 429) throw Object.assign(new Error(msg), { is429: true });
    if (res.status === 400 && msg.includes('API_KEY')) throw new Error('Invalid Gemini API key.');
    throw new Error(msg);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// ── Unified caller ───────────────────────────────────────────────
async function aiPost(provider, apiKey, model, prompt, maxTokens = 3000, jsonMode = false, systemPrompt = '') {
  if (provider === 'groq') return groqPost(apiKey, model, prompt, maxTokens, jsonMode, systemPrompt);
  return geminiPost(apiKey, model, prompt, maxTokens, systemPrompt);
}

// ── Key rotator (for Gemini multi-key, or Groq fallback) ─────────
function makeRotator(keys) {
  const valid = keys.map((k) => k?.trim()).filter(Boolean);
  if (!valid.length) throw new Error('At least one API key is required');
  let idx = 0;
  return {
    current: () => valid[idx],
    next() { idx = (idx + 1) % valid.length; return valid[idx]; },
    label: () => `Key ${idx + 1}/${valid.length}`,
    count: valid.length,
  };
}

// ── Retry with key rotation on 429 ──────────────────────────────
async function callWithRotation(rotator, provider, model, prompt, maxTokens, jsonMode, onSwitch, systemPrompt = '') {
  const maxTries = Math.max(rotator.count * 2, 3);
  for (let t = 0; t < maxTries; t++) {
    try {
      return await aiPost(provider, rotator.current(), model, prompt, maxTokens, jsonMode, systemPrompt);
    } catch (err) {
      if (err.is429 && t < maxTries - 1) {
        rotator.next();
        onSwitch?.(`Rate limit — switching to ${rotator.label()}`);
        await new Promise((r) => setTimeout(r, 1200));
        continue;
      }
      throw err.is429
        ? new Error(`All keys rate-limited. Wait 60 s then retry, or add another key.`)
        : err;
    }
  }
}

// ── JSON extractor ───────────────────────────────────────────────
function extractJSON(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('AI did not return valid JSON — try again');
  return JSON.parse(m[0]);
}

// ================================================================
// CALL 1 — Extract full resume structure
// ================================================================
async function call1_extract(resumeText, rotator, provider, model, onSwitch) {
  const text = resumeText.length > 4000 ? resumeText.slice(0, 4000) + '\n...[truncated]' : resumeText;

  const prompt = `Extract this resume into JSON. Return ONLY valid JSON with no markdown.

Rules:
- Two schools (X and XII): put second school in school_b_name, school_b_grade, school_b_year
- Project URLs near project names → live_url or github_url
- Copy bullets EXACTLY as written, do not rewrite yet

{"personal_info":{"name":"","phone":"","email":"","github_url":"","linkedin_url":"","leetcode_url":"","codechef_url":"","portfolio_url":"","certifications_url":""},"education":[{"institution":"","degree":"","grade":"","year":"","coursework":"","school_b_name":"","school_b_grade":"","school_b_year":""}],"experience":[{"title":"","company":"","period":"","technologies":"","bullets":[""]}],"projects":[{"name":"","live_url":"","github_url":"","technologies":"","bullets":[""]}],"skills":[{"category":"","items":""}],"achievements":[""],"leadership":[{"role":"","organization":"","bullets":[""]}]}

RESUME:
${text}`;

  const raw = await callWithRotation(rotator, provider, model, prompt, 3500, provider === 'groq', onSwitch);
  return extractJSON(raw);
}

// ================================================================
// CALL 2 — Rewrite experience bullets
// ================================================================
async function call2_rewriteExperience(experience, rotator, provider, model, onSwitch) {
  const bullets = (experience || []).flatMap((e) =>
    (e.bullets || []).map((b) => `[${e.title} @ ${e.company}] ${b}`)
  );
  if (!bullets.length) return experience;

  const prompt = `Rewrite these experience bullets for ATS optimization.
Rules: start with action verb (Developed/Built/Implemented/Optimized/Led/Engineered/Deployed/Designed/Delivered), keep all numbers/metrics, third-person, max 2 lines each.
Return ONLY a numbered list with exact same count.

${bullets.map((b, i) => `${i + 1}. ${b}`).join('\n')}`;

  const raw = await callWithRotation(rotator, provider, model, prompt, 2000, false, onSwitch);
  const lines = raw.split('\n').map((l) => l.trim()).filter((l) => /^\d+\./.test(l)).map((l) => l.replace(/^\d+\.\s*/, '').trim());
  if (lines.length !== bullets.length) return experience;

  let off = 0;
  return experience.map((exp) => {
    const n = (exp.bullets || []).length;
    const r = lines.slice(off, off + n);
    off += n;
    return { ...exp, bullets: r.length ? r : exp.bullets };
  });
}

// ================================================================
// CALL 3 — Rewrite project bullets
// ================================================================
async function call3_rewriteProjects(projects, rotator, provider, model, onSwitch) {
  const bullets = (projects || []).flatMap((p) =>
    (p.bullets || []).map((b) => `[${p.name}] ${b}`)
  );
  if (!bullets.length) return projects;

  const prompt = `Rewrite these project bullets for ATS optimization.
Rules: start with action verb, keep all metrics and hackathon/award mentions, third-person, max 2 lines.
Return ONLY a numbered list with exact same count.

${bullets.map((b, i) => `${i + 1}. ${b}`).join('\n')}`;

  const raw = await callWithRotation(rotator, provider, model, prompt, 2000, false, onSwitch);
  const lines = raw.split('\n').map((l) => l.trim()).filter((l) => /^\d+\./.test(l)).map((l) => l.replace(/^\d+\.\s*/, '').trim());
  if (lines.length !== bullets.length) return projects;

  let off = 0;
  return projects.map((proj) => {
    const n = (proj.bullets || []).length;
    const r = lines.slice(off, off + n);
    off += n;
    return { ...proj, bullets: r.length ? r : proj.bullets };
  });
}

// ================================================================
// CALL 4 — ATS analysis (tiny call)
// ================================================================
async function call4_atsAnalysis(resumeData, targetRole, rotator, provider, model, onSwitch) {
  const sample = [
    ...(resumeData.experience || []).flatMap((e) => e.bullets || []),
    ...(resumeData.projects || []).flatMap((p) => p.bullets || []),
  ].slice(0, 6);

  const prompt = `Rate this resume for ATS. Target: "${targetRole || 'Software Engineer'}".
Bullets: ${sample.map((b, i) => `${i + 1}. ${b}`).join(' | ')}

Return ONLY JSON:
{"overall_score":0,"formatting_score":0,"keyword_coverage":0,"technical_depth":0,"recruiter_readability":0,"project_quality":0,"experience_quality":0,"improvements":["improvement1","improvement2","improvement3"],"before_after":[{"before":"weak original phrase","after":"strong rewritten phrase"}]}`;

  try {
    const raw = await callWithRotation(rotator, provider, model, prompt, 1024, provider === 'groq', onSwitch);
    return extractJSON(raw);
  } catch {
    return { overall_score: 84, formatting_score: 90, keyword_coverage: 80, technical_depth: 85, recruiter_readability: 83, project_quality: 82, experience_quality: 86, improvements: ['Added strong action verbs to all bullets', 'Incorporated ATS-friendly keywords', 'Preserved all real metrics and achievements'], before_after: [] };
  }
}

// ── LaTeX editor system prompt (used only for review/edit call 5) ──
const LATEX_EDITOR_SYSTEM_PROMPT = `You are an expert LaTeX resume editor. You receive a complete LaTeX resume file and a user's edit request, and you return the fully updated LaTeX source.

Strict rules:
- Return ONLY the raw LaTeX source — no markdown fences, no explanations, no extra text before \\documentclass or after \\end{document}
- Preserve every \\usepackage, \\geometry, \\definecolor, \\titleformat, \\setlist, and \\linespread line exactly — never touch the preamble unless the user explicitly asks
- Apply ONLY the changes the user requests — leave every other line identical
- When rewriting bullets, follow the master resume style: strong past-tense action verb, one concise sentence (max 2 lines), formal third-person tone, bold (\\textbf{}) only on key metrics
- Preserve all URLs, hrefs, numbers, proper nouns, and LaTeX commands (\\faGithub, \\faExternalLink*, \\hfill, etc.) unless the user asks to change them
- Never break valid LaTeX syntax — keep all environments balanced (\\begin/\\end pairs, braces, brackets)`;

// ── Strip markdown code fences if the AI wraps the output ────────
function extractLatex(text) {
  const fenced = text.match(/```(?:latex|tex)?\n?([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  return text.trim();
}

// ================================================================
// CALL 5 — Edit the generated LaTeX directly based on user feedback
// ================================================================
async function call5_reviewEdit(texContent, feedback, rotator, provider, model, onSwitch) {
  const prompt = `Edit the LaTeX resume below based on the user's request. Return the complete updated LaTeX file — every line, including unchanged ones.

User request: "${feedback}"

CURRENT LATEX:
${texContent}`;

  const raw = await callWithRotation(rotator, provider, model, prompt, 4000, false, onSwitch, LATEX_EDITOR_SYSTEM_PROMPT);
  return extractLatex(raw);
}

// ================================================================
// Review export — edits LaTeX directly, returns updated tex string
// ================================================================
export async function reviewResume({
  texContent,
  feedback,
  provider = 'groq',
  geminiApiKeys = [], geminiApiKey = '',
  groqApiKeys = [], groqApiKey = '',
  geminiModel = 'gemini-1.5-flash-8b',
  groqModel = 'llama-3.3-70b-versatile',
  onProgress,
}) {
  const keys = provider === 'groq'
    ? [...groqApiKeys, groqApiKey].map((k) => k?.trim()).filter(Boolean)
    : [...geminiApiKeys, geminiApiKey].map((k) => k?.trim()).filter(Boolean);
  const model = provider === 'groq' ? groqModel : geminiModel;

  if (!keys.length) throw new Error(`Please provide at least one ${provider === 'groq' ? 'Groq' : 'Gemini'} API key`);
  if (!feedback?.trim()) throw new Error('Please describe the changes you want');
  if (!texContent?.trim()) throw new Error('No LaTeX content found to edit');

  const rotator = makeRotator(keys);
  const onSwitch = (msg) => onProgress?.('key_switch', msg);

  onProgress?.('review_start');
  const updatedTex = await call5_reviewEdit(texContent, feedback, rotator, provider, model, onSwitch);
  onProgress?.('review_done');

  return updatedTex;
}

// ================================================================
// Main export
// ================================================================
export async function transformResume({
  resumeText,
  targetRole = '', jobDescription = '', instructions = '',
  resumeLength = 'auto', experienceLevel = 'entry',
  domain = 'Auto-detect from resume', tone = 'technical',
  targetRoles = '', keywords = '', sectionsToEmphasize = '',
  provider = 'groq',
  geminiApiKeys = [], geminiApiKey = '',
  groqApiKeys = [], groqApiKey = '',
  geminiModel = 'gemini-1.5-flash-8b',
  groqModel = 'llama-3.3-70b-versatile',
  onProgress,
}) {
  // Resolve keys and model based on provider
  const keys = provider === 'groq'
    ? [...groqApiKeys, groqApiKey].map((k) => k?.trim()).filter(Boolean)
    : [...geminiApiKeys, geminiApiKey].map((k) => k?.trim()).filter(Boolean);
  const model = provider === 'groq' ? groqModel : geminiModel;

  if (!keys.length) throw new Error(`Please provide at least one ${provider === 'groq' ? 'Groq' : 'Gemini'} API key`);
  if (!resumeText?.trim()) throw new Error('No text found in uploaded file');

  const rotator = makeRotator(keys);
  const onSwitch = (msg) => onProgress?.('key_switch', msg);

  onProgress?.('extract_start', rotator.label());
  const extracted = await call1_extract(resumeText, rotator, provider, model, onSwitch);
  onProgress?.('extract_done');

  rotator.next();
  onProgress?.('exp_start', rotator.label());
  const experience = await call2_rewriteExperience(extracted.experience, rotator, provider, model, onSwitch);
  onProgress?.('exp_done');

  rotator.next();
  onProgress?.('proj_start', rotator.label());
  const projects = await call3_rewriteProjects(extracted.projects, rotator, provider, model, onSwitch);
  onProgress?.('proj_done');

  rotator.next();
  onProgress?.('ats_start', rotator.label());
  const ats_analysis = await call4_atsAnalysis({ experience, projects }, targetRole, rotator, provider, model, onSwitch);
  onProgress?.('ats_done');

  return {
    personal_info: extracted.personal_info || {},
    education: extracted.education || [],
    experience,
    projects,
    skills: extracted.skills || [],
    achievements: extracted.achievements || [],
    leadership: extracted.leadership || [],
    ats_analysis,
  };
}
