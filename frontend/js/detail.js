(function () {
  const el = document.getElementById("post-detail");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  function normalizeYoutubeUrls(raw) {
    if (raw == null) return [];
    if (Array.isArray(raw)) return raw.map((s) => String(s).trim()).filter(Boolean);
    if (typeof raw === "string") {
      const t = raw.trim();
      if (!t) return [];
      if (t.startsWith("[") || t.startsWith("{")) {
        try {
          const p = JSON.parse(t);
          return Array.isArray(p)
            ? p.map((s) => String(s).trim()).filter(Boolean)
            : [];
        } catch {
          return [t];
        }
      }
      return [t];
    }
    return [];
  }

  /** Returns https://www.youtube.com/embed/VIDEO_ID or null */
  function youtubeEmbedUrl(raw) {
    let s = String(raw || "").trim();
    if (!s) return null;
    if (!/^https?:\/\//i.test(s)) s = "https://" + s;
    let u;
    try {
      u = new URL(s);
    } catch {
      return null;
    }
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === "youtu.be") {
      const vid = u.pathname.replace(/^\//, "").split("/")[0];
      if (vid) return "https://www.youtube.com/embed/" + encodeURIComponent(vid);
      return null;
    }
    if (!host.endsWith("youtube.com")) return null;
    const v = u.searchParams.get("v");
    if (v) return "https://www.youtube.com/embed/" + encodeURIComponent(v);
    const path = u.pathname.replace(/\/+$/, "");
    let m = path.match(/^\/shorts\/([^/?]+)/);
    if (m) return "https://www.youtube.com/embed/" + encodeURIComponent(m[1]);
    m = path.match(/^\/embed\/([^/?]+)/);
    if (m) return "https://www.youtube.com/embed/" + encodeURIComponent(m[1]);
    m = path.match(/^\/live\/([^/?]+)/);
    if (m) return "https://www.youtube.com/embed/" + encodeURIComponent(m[1]);
    return null;
  }

  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  if (!el || !window.api) return;
  if (!id) {
    el.innerHTML = '<p class="msg error">Мэдээний дугаар байхгүй.</p>';
    return;
  }

  window.api
    .request("/posts/" + encodeURIComponent(id))
    .then((p) => {
      document.title = (p.title || "Мэдээ") + " — Их сургууль";
      const urls = normalizeYoutubeUrls(p.youtube_urls || p.youtubeUrls);
      const embeds = urls
        .map(youtubeEmbedUrl)
        .filter(Boolean)
        .map(
          (src) =>
            '<div class="embed"><iframe src="' +
            esc(src) +
            '" title="YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div>'
        )
        .join("");
      const imgs = (Array.isArray(p.images) ? p.images : [])
        .map(
          (src) =>
            '<figure class="inline-img"><img src="' +
            esc(src) +
            '" alt="" loading="lazy" /></figure>'
        )
        .join("");
      el.innerHTML =
        "<h1>" +
        esc(p.title) +
        "</h1>" +
        '<p class="labels"><span class="pill">' +
        esc(p.title_label || p.titleLabel || "") +
        '</span> <span class="pill secondary">' +
        esc(p.text_label || p.textLabel || "") +
        "</span></p>" +
        '<p class="meta">#' +
        p.id +
        (p.author_username ? " · " + esc(p.author_username) : "") +
        (p.created_at ? " · " + esc(p.created_at) : "") +
        "</p>" +
        (embeds ? '<section class="media">' + embeds + "</section>" : "") +
        (imgs ? '<section class="gallery">' + imgs + "</section>" : "") +
        '<div class="body">' +
        esc(p.body || "") +
        "</div>";
    })
    .catch((e) => {
      el.innerHTML =
        '<p class="msg error">' +
        (e.data && e.data.error ? e.data.error : e.message) +
        "</p>";
    });
})();
