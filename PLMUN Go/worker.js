export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/transcribe' && request.method === 'POST') {
      try {
        if (!env.AI) {
          return new Response(JSON.stringify({ error: 'AI binding missing on Worker' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        const audioBuffer = await request.arrayBuffer();
        const result = await env.AI.run('@cf/openai/whisper', {
          audio: [...new Uint8Array(audioBuffer)]
        });
        return new Response(JSON.stringify({ text: result.text || '' }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: String(err.message || err) }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    return env.ASSETS.fetch(request);
  }
};