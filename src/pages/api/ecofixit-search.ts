import type { APIRoute } from 'astro';
import { resolveEcoFixitSearch, validateFixitInput } from '../../lib/ecofixit-service';

export const prerender = false;

interface CloudflareRuntimeEnv {
  GEMINI_API_KEY?: string;
  SERPER_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const validation = validateFixitInput(body);
    if (!validation.ok) {
      return new Response(JSON.stringify({ error: validation.error }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const runtimeEnv =
      ((locals as { runtime?: { env?: CloudflareRuntimeEnv } })?.runtime?.env) || {};
    const geminiKey = runtimeEnv.GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY;
    const serperKey = runtimeEnv.SERPER_API_KEY || import.meta.env.SERPER_API_KEY;
    const turnstileSecret =
      runtimeEnv.TURNSTILE_SECRET_KEY || import.meta.env.TURNSTILE_SECRET_KEY;

    // Optional Cloudflare Turnstile verification if secret is enabled in production
    if (turnstileSecret) {
      const token = (body as Record<string, unknown>).turnstileToken;
      if (typeof token !== 'string' || !token.trim()) {
        return new Response(JSON.stringify({ error: 'Verifikasi keamanan Turnstile diperlukan.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ secret: turnstileSecret, response: token }),
      });
      const verifyJson = (await verifyRes.json()) as { success?: boolean };
      if (!verifyJson.success) {
        return new Response(JSON.stringify({ error: 'Token Turnstile tidak valid.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const result = await resolveEcoFixitSearch(validation.query, validation.category, {
      GEMINI_API_KEY: geminiKey,
      SERPER_API_KEY: serperKey,
    });

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'private, max-age=60',
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Gagal memproses permintaan EcoFixit.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
