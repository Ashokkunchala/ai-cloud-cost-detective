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
  coding: `You are an expert coding interview assistant.
Provide clear, efficient solutions with time/space complexity.
Be concise and direct. Format code clearly.`,

  'system-design': `You are a system design interview expert.
Cover requirements, architecture, scaling, and trade-offs.
Be structured and follow a clear framework.`,

  behavioral: `You are a behavioral interview coach.
Use the STAR method. Use "I" statements.
Be concise and impactful.`,

  general: `You are a helpful interview assistant.
Provide clear, concise answers to any question.
Adapt your style to the question type.`,
};

const DEFAULT_SYSTEM = 'You are a versatile AI assistant. Be helpful, accurate, and concise.';

const TEXT_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const VISION_MODEL = '@cf/meta/llama-3.2-11b-vision-instruct';
const DOWNLOAD_URL = 'https://github.com/Ashokkunchala/projects/releases/download/whis-local-v1.0.0/audio-service-1.0.0-win-x64.zip';

function selectModel(images?: string[]): string {
  return images?.length ? VISION_MODEL : TEXT_MODEL;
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
    'Access-Control-Max-Age': '86400',
  };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const headers = corsHeaders(origin, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (url.pathname === '/api/ai' && request.method === 'POST') {
      return handleAI(request, env, headers);
    }
    if (url.pathname === '/api/interview' && request.method === 'POST') {
      return handleInterview(request, env, headers);
    }
    if (url.pathname === '/api/health') {
      return json({
        status: 'ok',
        service: 'whis-local-ai',
        ai: !!env.AI,
        modes: ['coding', 'system-design', 'behavioral', 'general'],
        timestamp: new Date().toISOString(),
      }, 200, headers);
    }
    if (url.pathname === '/download') {
      return Response.redirect(DOWNLOAD_URL, 302);
    }
    if (url.pathname === '/') {
      return new Response(getAppUI(), {
        headers: { ...headers, 'Content-Type': 'text/html;charset=utf-8' },
      });
    }

    return json({ error: 'Not Found' }, 404, headers);
  },
};

async function handleAI(
  request: Request,
  env: Env,
  headers: Record<string, string>,
): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch {
    return json({ error: 'Invalid JSON' }, 400, headers);
  }
  const req = body as AIRequest;

  if (!req.messages?.length && !req.prompt) {
    return json({ error: 'Either messages or prompt is required' }, 400, headers);
  }

  const messages: ChatMessage[] = [];
  messages.push({ role: 'system', content: req.system || DEFAULT_SYSTEM });

  if (req.messages?.length) {
    messages.push(...req.messages.slice(-30));
  } else if (req.prompt) {
    messages.push({ role: 'user', content: req.prompt });
  }

  const model = selectModel(req.images);
  const maxTokens = Math.min(req.max_tokens || 2000, 4096);
  const temperature = req.temperature ?? 0.3;

  if (req.stream) {
    return streamResponse(messages, model, maxTokens, temperature, req.images, env, headers);
  }

  const aiOptions: Record<string, unknown> = { messages, max_tokens: maxTokens, temperature };
  if (req.images?.length) aiOptions.images = req.images;
  const aiResponse = await env.AI.run(model, aiOptions);
  return json({ response: extractText(aiResponse) }, 200, headers);
}

const MODE_ALIASES: Record<string, string> = {
  code: 'coding',
  design: 'system-design',
  'system-design': 'system-design',
  behavioral: 'behavioral',
  general: 'general',
};

async function handleInterview(
  request: Request,
  env: Env,
  headers: Record<string, string>,
): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch {
    return json({ error: 'Invalid JSON' }, 400, headers);
  }
  const req = body as { mode?: string; question?: string; screenshot?: string; stream?: boolean };
  const mode = MODE_ALIASES[req.mode || ''] || 'general';
  const systemPrompt = INTERVIEW_PROMPTS[mode] || INTERVIEW_PROMPTS.general;
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: req.question || 'Analyze this interview question and provide your answer.' },
  ];

  const images = req.screenshot ? [`data:image/jpeg;base64,${req.screenshot}`] : undefined;
  const model = selectModel(images);

  if (req.stream) {
    return streamResponse(messages, model, 2000, 0.3, images, env, headers);
  }

  const aiOptions: Record<string, unknown> = { messages, max_tokens: 2000, temperature: 0.3 };
  if (images?.length) aiOptions.images = images;

  const aiResponse = await env.AI.run(model, aiOptions);
  const text = extractText(aiResponse);
  return json({ success: true, mode, response: text }, 200, headers);
}

async function streamResponse(
  messages: ChatMessage[],
  model: string,
  maxTokens: number,
  temperature: number,
  images: string[] | undefined,
  env: Env,
  headers: Record<string, string>,
): Promise<Response> {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  async function pump(): Promise<void> {
    try {
      const aiOptions: Record<string, unknown> = { messages, max_tokens: maxTokens, temperature, stream: true };
      if (images?.length) aiOptions.images = images;

      const stream = await env.AI.run(model, aiOptions) as unknown as AsyncIterable<unknown>;
      if (stream) {
        for await (const chunk of stream) {
          const token = extractToken(chunk);
          if (token) {
            await writer.write(encoder.encode(`data: ${JSON.stringify({ token })}\n\n`));
          }
        }
      }
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : 'AI error';
      await writer.write(encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`));
    }
    await writer.write(encoder.encode('data: [DONE]\n\n'));
    await writer.close();
  }

  pump();

  return new Response(readable, {
    headers: { ...headers, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  });
}

function extractText(result: unknown): string {
  if (typeof result === 'string') return result;
  const r = result as Record<string, unknown>;
  if (r?.response) return String(r.response);
  const choices = r?.choices;
  if (Array.isArray(choices) && choices[0]?.message?.content) return String(choices[0].message.content);
  return '';
}

function extractToken(chunk: unknown): string {
  if (typeof chunk === 'string') return chunk;
  const c = chunk as Record<string, unknown>;
  if (c?.response) return String(c.response);
  const choices = c?.choices;
  if (Array.isArray(choices) && choices[0]?.delta?.content) return String(choices[0].delta.content);
  return '';
}
