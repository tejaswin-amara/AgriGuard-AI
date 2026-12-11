export interface Env {
  ASSETS: Fetcher;
  BACKEND_ORIGIN: string;
  AGRIGUARD_API_KEY?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      const targetUrl = new URL(url.pathname + url.search, env.BACKEND_ORIGIN);
      const headers = new Headers(request.headers);
      headers.delete("host");

      if (env.AGRIGUARD_API_KEY) {
        headers.set("X-API-Key", env.AGRIGUARD_API_KEY);
      }

      const proxiedRequest = new Request(targetUrl.toString(), {
        method: request.method,
        headers,
        body:
          request.method === "GET" || request.method === "HEAD"
            ? undefined
            : request.body,
        redirect: "manual",
      });

      return fetch(proxiedRequest);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
