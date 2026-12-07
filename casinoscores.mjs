// Proxy server-side para a API CasinoScores.
// O navegador consulta a função da própria Netlify, evitando CORS direto.
export default async (request) => {
  if (request.method !== "GET") {
    return new Response(JSON.stringify({ error: "Método não permitido" }), {
      status: 405,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
    });
  }

  const upstreamUrl = "https://api.casinoscores.com/svc-evolution-game-events/api/bacbo/latest";

  try {
    const upstream = await fetch(upstreamUrl, {
      method: "GET",
      headers: { "accept": "application/json" },
      signal: AbortSignal.timeout(12000)
    });

    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
        "cache-control": "no-store, max-age=0"
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      error: "Não foi possível consultar a CasinoScores",
      detail: String(error?.message || error)
    }), {
      status: 502,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
    });
  }
};
