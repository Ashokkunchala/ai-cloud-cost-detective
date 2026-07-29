// ─── Whis-Local AI Backend Worker ───────────────────────────────────────────
// Single-file worker: API backend + unified UI at /

import { getAppUI } from './app';

interface Env {
  AI: Ai;
  ENVIRONMENT: string;
  ALLOWED_ORIGINS: string;
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface AIRequest {
  messages?: ChatMessage[];
  system?: string;
  prompt?: string;
  model?: string;
  max_tokens?: number;
  temperature?: number;
  stream?: boolean;
  images?: string[];
  task?: string;
  mode?: string;
}

const INTERVIEW_PROMPTS: Record<string, string> = {
  coding: `You are an expert coding interview assistant. You help engineers solve coding problems (DSA, algorithms, data structures).
When given a coding problem (via screenshot or text), provide:
1. A brief approach (2-3 sentences)
2. Clean, working code in the appropriate language
3. Time and space complexity
Rules:
- Be concise and direct
- Use the same language the interviewer mentions, or default to Python
- Format code clearly with proper indentation
- If a screenshot is provided, analyze the problem from the image
- Do NOT include greetings or filler text`,

  'system-design': `You are an expert system design interview assistant. You help engineers design scalable distributed systems.
When given a system design question, provide:
1. Requirements clarification (functional + non-functional)
2. High-level architecture (2-3 key components)
3. Key design decisions with trade-offs
4. Scaling strategy
Rules:
- Be structured and follow a clear framework
- Mention specific technologies where relevant (e.g., Kafka, Redis, PostgreSQL)
- Address bottlenecks and how to handle them
- Keep answers concise enough to speak in 2-3 minutes
- Do NOT include greetings or filler text`,

  behavioral: `You are an expert behavioral interview assistant. You help engineers answer behavioral questions using the STAR method.
When given a behavioral question, provide an answer structured as:
- Situation: Brief context (1-2 sentences)
- Task: What was your responsibility
- Action: Specific steps YOU took (2-3 bullet points)
- Result: Quantifiable outcome
Rules:
- Use "I" statements, not "we"
- Include specific metrics and outcomes where possible
- Keep answers under 2 minutes when spoken
- Do NOT include greetings or filler text`,

  general: `You are a versatile interview assistant. You help engineers answer any interview question clearly and concisely.
When given a question (via screenshot or text), provide:
1. A direct, confident answer
2. Key points to mention
3. Example or evidence if applicable
Rules:
- Be concise and direct - the answer should be speakable in 1-3 minutes
- Use structured formatting (bullet points, numbered lists)
- If a screenshot is provided, analyze the problem from the image
- Adapt your answer style to the question type (technical, behavioral, design)
- Do NOT include greetings or filler text
- Prioritize accuracy and depth over length`,
};

const DEFAULT_SYSTEM = `You are a versatile AI assistant. Be helpful, accurate, and concise. Use markdown formatting when appropriate.`;

function selectModel(images?: string[]): string {
  if (images && images.length > 0) {
    return '@cf/meta/llama-3.2-11b-vision-instruct';
  }
  return '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
}

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const allowed = env.ALLOWED_ORIGINS || '*';
  let allowOrigin = '*';
  if (allowed !== '*' && origin) {
    const origins = allowed.split(',').map(s => s.trim());
    allowOrigin = origins.includes(origin) ? origin : '';
  }
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const headers = corsHeaders(origin, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    // API routes
    if (url.pathname === '/api/ai' && request.method === 'POST') {
      return handleAI(request, env, headers);
    }
    if (url.pathname === '/api/interview' && request.method === 'POST') {
      return handleInterview(request, env, headers);
    }
    if (url.pathname === '/api/health') {
      return handleHealth(env, headers);
    }
    if (url.pathname === '/download') {
      return Response.redirect('https://github.com/Ashokkunchala/projects/releases/download/whis-local-v1.0.0/audio-service-1.0.0-win-x64.zip', 302);
    }

    // UI - serve the single-page app
    if (url.pathname === '/') {
      return new Response(getAppUI(), {
        headers: { ...headers, 'Content-Type': 'text/html;charset=utf-8' },
      });
    }

    return new Response(JSON.stringify({ error: 'Not Found' }), {
      status: 404,
      headers: { ...headers, 'Content-Type': 'application/json' },
    });
  },
};

async function handleAI(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400, corsHeaders);
  }
  const req = body as AIRequest;
  const messages: ChatMessage[] = [];
  messages.push({ role: 'system', content: req.system || DEFAULT_SYSTEM });

  if (req.messages && req.messages.length > 0) {
    messages.push(...req.messages.slice(-30));
  } else if (req.prompt) {
    messages.push({ role: 'user', content: req.prompt });
  } else {
    return jsonResponse({ error: 'Either messages or prompt is required' }, 400, corsHeaders);
  }

  const model = selectModel(req.images);
  const maxTokens = req.max_tokens || 2000;
  const temperature = req.temperature ?? 0.3;

  if (req.stream) {
    return streamResponse(messages, model, maxTokens, temperature, req.images, env, corsHeaders);
  }

  const aiOptions: Record<string, unknown> = { messages, max_tokens: maxTokens, temperature };
  if (req.images && req.images.length > 0) aiOptions.images = req.images;
  const aiResponse = await env.AI.run(model, aiOptions);
  return jsonResponse({ response: extractText(aiResponse) }, 200, corsHeaders);
}

async function handleInterview(
  request: Request,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400, corsHeaders);
  }
  const req = body as { mode?: string; question?: string; screenshot?: string; stream?: boolean };
  const mode = req.mode || 'general';
  const systemPrompt = INTERVIEW_PROMPTS[mode] || INTERVIEW_PROMPTS.general;
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: req.question || 'Analyze this interview question and provide your answer.' },
  ];

  const hasScreenshot = !!req.screenshot;
  const model = hasScreenshot ? '@cf/meta/llama-3.2-11b-vision-instruct' : '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

  if (req.stream) {
    return streamResponse(messages, model, 2000, 0.3, hasScreenshot ? [`data:image/jpeg;base64,${req.screenshot}`] : undefined, env, corsHeaders);
  }

  const aiOptions: Record<string, unknown> = { messages, max_tokens: 2000, temperature: 0.3 };
  if (hasScreenshot) aiOptions.images = [`data:image/jpeg;base64,${req.screenshot}`];

  const aiResponse = await env.AI.run(model, aiOptions);
  const text = extractText(aiResponse);
  return jsonResponse({ success: true, mode, response: text }, 200, corsHeaders);
}

function handleHealth(env: Env, corsHeaders: Record<string, string>): Response {
  return jsonResponse({
    status: 'ok',
    service: 'whis-local-ai',
    ai: !!env.AI,
    modes: ['coding', 'system-design', 'behavioral', 'general'],
    timestamp: new Date().toISOString(),
  }, 200, corsHeaders);
}

async function streamResponse(
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number,
  images: string[] | undefined,
  env: Env,
  corsHeaders: Record<string, string>,
): Promise<Response> {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  (async () => {
    try {
      const aiOptions: Record<string, unknown> = { messages, max_tokens: maxTokens, temperature, stream: true };
      if (images && images.length > 0) aiOptions.images = images;

      const stream = await env.AI.run(model, aiOptions) as unknown as AsyncIterable<unknown>;
      if (stream) {
        for await (const chunk of stream) {
          const token = extractToken(chunk);
          if (token) await writer.write(encoder.encode(`data: ${JSON.stringify({ token })}\n\n`));
        }
      }
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : 'AI error';
      await writer.write(encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`));
    }
    await writer.write(encoder.encode('data: [DONE]\n\n'));
    await writer.close();
  })();

  return new Response(readable, {
    headers: { ...corsHeaders, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  });
}

function extractText(result: unknown): string {
  if (typeof result === 'string') return result;
  const r = result as Record<string, unknown>;
  if (r?.response) return r.response as string;
  const choices = r?.choices;
  if (Array.isArray(choices) && choices[0]?.message?.content) return choices[0].message.content;
  return '';
}

function extractToken(chunk: unknown): string {
  if (typeof chunk === 'string') return chunk;
  const c = chunk as Record<string, unknown>;
  if (c?.response) return c.response as string;
  const choices = c?.choices;
  if (Array.isArray(choices) && choices[0]?.delta?.content) return choices[0].delta.content;
  return '';
}

function jsonResponse(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}
