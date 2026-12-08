export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/transcribe' && request.method === 'POST') {
      const audioBuffer = await request.arrayBuffer();
      const result = await env.AI.run('@cf/openai/whisper', {
        audio: [...new Uint8Array(audioBuffer)]
      });
      return new Response(JSON.stringify({ text: result.text || '' }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return env.ASSETS.fetch(request);
  }
};