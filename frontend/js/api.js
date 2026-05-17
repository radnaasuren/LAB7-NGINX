(function () {
  const API_BASE =
    window.API_BASE ||
    `${window.location.protocol}//${window.location.hostname}:5001/api`;

  function normalizeBody(body, headers) {
    const h = { ...headers };
    if (body == null) {
      return { body: undefined, headers: h };
    }
    if (typeof body === "string") {
      return { body, headers: h };
    }
    if (
      body instanceof FormData ||
      body instanceof Blob ||
      body instanceof ArrayBuffer ||
      body instanceof URLSearchParams
    ) {
      return { body, headers: h };
    }
    if (typeof body === "object") {
      if (!h["Content-Type"] && !h["content-type"]) {
        h["Content-Type"] = "application/json";
      }
      return { body: JSON.stringify(body), headers: h };
    }
    return { body, headers: h };
  }

  window.api = {
    base: API_BASE,

    async request(path, options = {}) {
      const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
      const headers = { ...(options.headers || {}) };
      const { body, headers: merged } = normalizeBody(options.body, headers);
      const res = await fetch(url, {
        ...options,
        body,
        credentials: "include",
        headers: merged,
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = { raw: text };
      }
      if (!res.ok) {
        const err = new Error(data?.error || res.statusText || "Request failed");
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },
  };
})();
