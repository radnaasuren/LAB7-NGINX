(function () {
  const listEl = document.getElementById("post-list");
  if (!listEl || !window.api) return;

  function label(p, snake, camel) {
    return p[snake] != null && p[snake] !== ""
      ? p[snake]
      : p[camel] != null
        ? p[camel]
        : "";
  }

  async function load() {
    listEl.innerHTML = "<p class=\"empty\">Ачаалж байна…</p>";
    try {
      const data = await window.api.request("/posts");
      const posts = data.posts || [];
      if (!posts.length) {
        listEl.innerHTML = "<p class=\"empty\">Одоогоор мэдээ байхгүй байна.</p>";
        return;
      }
      listEl.innerHTML = posts
        .map((p) => {
          const titleLabel = label(p, "title_label", "titleLabel");
          const textLabel = label(p, "text_label", "textLabel");
          const yt = Number(p.youtube_count) || 0;
          const imgN = Number(p.image_count) || 0;
          const cover = p.cover_image || "";
          const metaParts = [`#${p.id}`];
          if (yt) metaParts.push(`${yt} видео`);
          if (imgN) metaParts.push(`${imgN} зураг`);
          const pillParts = [];
          if (titleLabel) {
            pillParts.push(
              `<span class="pill">${escapeHtml(titleLabel)}</span>`
            );
          }
          if (textLabel) {
            pillParts.push(
              `<span class="pill secondary">${escapeHtml(textLabel)}</span>`
            );
          }
          const pillsRow = pillParts.length
            ? `<p class="labels card-labels">${pillParts.join(" ")}</p>`
            : "";
          const coverRow = cover
            ? `<div class="card-cover"><img src="${escapeHtml(
                cover
              )}" alt="" loading="lazy" /></div>`
            : "";
          return `
        <article class="card">
          <h2><a href="detail.html?id=${p.id}">${escapeHtml(p.title)}</a></h2>
          ${pillsRow}
          ${coverRow}
          <p class="meta">${escapeHtml(metaParts.join(" · "))}</p>
        </article>`;
        })
        .join("");
    } catch (e) {
      listEl.innerHTML =
        `<p class="msg error">API алдаа: ${escapeHtml(e.message || String(e))}</p>`;
    }
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  load();
})();
