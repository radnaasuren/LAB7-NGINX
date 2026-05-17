(function () {
  const tableBody = document.getElementById("posts-body");
  const form = document.getElementById("post-form");
  const msg = document.getElementById("admin-msg");
  const editId = document.getElementById("edit-id");
  const titleEl = document.getElementById("title");
  const titleLabelEl = document.getElementById("title-label");
  const textLabelEl = document.getElementById("text-label");
  const youtubeUrlsEl = document.getElementById("youtube-urls");
  const youtubeHintEl = document.getElementById("youtube-urls-hint");
  const imagesInput = document.getElementById("images");
  const imagePreviewEl = document.getElementById("image-preview");
  const bodyEl = document.getElementById("body");
  const cancelBtn = document.getElementById("cancel-edit");

  let existingImages = [];
  let pendingNewImages = [];

  if (!window.api) return;

  async function checkAuth() {
    try {
      const data = await window.api.request("/auth/me");
      const u = data.user;
      if (!u || !u.is_admin) {
        window.location.href = "login.html";
        return false;
      }
      return true;
    } catch {
      window.location.href = "login.html";
      return false;
    }
  }

  function showError(text) {
    if (!msg) return;
    msg.textContent = text;
    msg.className = "msg error";
  }

  function parseYoutubeLines() {
    const raw = (youtubeUrlsEl && youtubeUrlsEl.value) || "";
    return raw
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function updateYoutubeHint() {
    if (!youtubeHintEl) return;
    const n = parseYoutubeLines().length;
    youtubeHintEl.textContent =
      n === 0 ? "YouTube холбоос оруулаагүй." : `${n} YouTube холбоос.`;
  }

  function renderImagePreviews() {
    if (!imagePreviewEl) return;
    imagePreviewEl.innerHTML = "";
    const items = [];
    existingImages.forEach((src) => {
      items.push({ kind: "existing", src });
    });
    pendingNewImages.forEach((src) => {
      items.push({ kind: "pending", src });
    });
    if (!items.length) {
      imagePreviewEl.innerHTML =
        '<p class="field-hint">Зураг сонгоогүй байна.</p>';
      return;
    }
    for (const it of items) {
      const wrap = document.createElement("div");
      wrap.className = "image-preview-item";
      const img = document.createElement("img");
      img.src = it.src;
      img.alt = "";
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "image-preview-remove";
      rm.textContent = "×";
      rm.setAttribute("aria-label", "Зургийг хасах");
      rm.addEventListener("click", () => {
        if (it.kind === "existing") {
          const i = existingImages.indexOf(it.src);
          if (i !== -1) existingImages.splice(i, 1);
        } else {
          const i = pendingNewImages.indexOf(it.src);
          if (i !== -1) pendingNewImages.splice(i, 1);
        }
        renderImagePreviews();
      });
      wrap.appendChild(img);
      wrap.appendChild(rm);
      imagePreviewEl.appendChild(wrap);
    }
  }

  async function loadTable() {
    if (!tableBody) return;
    tableBody.innerHTML = "";
    try {
      const data = await window.api.request("/posts");
      const posts = data.posts || [];
      if (!posts.length) {
        tableBody.innerHTML =
          '<tr><td colspan="3" class="empty">Мэдээ байхгүй.</td></tr>';
        return;
      }
      for (const p of posts) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${p.id}</td>
          <td>${escapeHtml(p.title)}</td>
          <td>
            <button type="button" class="secondary btn-edit" data-id="${p.id}">Засах</button>
            <button type="button" class="danger btn-del" data-id="${p.id}">Устгах</button>
          </td>`;
        tableBody.appendChild(tr);
      }
      tableBody.querySelectorAll(".btn-edit").forEach((b) => {
        b.addEventListener("click", () => startEdit(Number(b.dataset.id)));
      });
      tableBody.querySelectorAll(".btn-del").forEach((b) => {
        b.addEventListener("click", () => removePost(Number(b.dataset.id)));
      });
    } catch (e) {
      showError(e.message || String(e));
    }
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function readFilesAsDataUrls(fileList) {
    const files = fileList ? Array.from(fileList) : [];
    if (!files.length) return Promise.resolve([]);
    return Promise.all(
      files.map(
        (file) =>
          new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || ""));
            r.onerror = () => reject(new Error("Файл уншихад алдаа"));
            r.readAsDataURL(file);
          })
      )
    );
  }

  async function startEdit(id) {
    try {
      const p = await window.api.request(`/posts/${id}`);
      if (editId) editId.value = String(p.id);
      if (titleEl) titleEl.value = p.title || "";
      if (titleLabelEl) titleLabelEl.value = p.title_label || p.titleLabel || "";
      if (textLabelEl) textLabelEl.value = p.text_label || p.textLabel || "";
      if (youtubeUrlsEl) {
        const urls = p.youtube_urls || p.youtubeUrls || [];
        youtubeUrlsEl.value = Array.isArray(urls) ? urls.join("\n") : "";
      }
      existingImages = Array.isArray(p.images) ? [...p.images] : [];
      pendingNewImages = [];
      if (imagesInput) imagesInput.value = "";
      if (bodyEl) bodyEl.value = p.body || "";
      updateYoutubeHint();
      renderImagePreviews();
    } catch (e) {
      showError(e.message || String(e));
    }
  }

  async function removePost(id) {
    if (!confirm("Устгахдаа итгэлтэй байна уу?")) return;
    try {
      await window.api.request(`/posts/${id}`, { method: "DELETE" });
      await loadTable();
      resetForm();
    } catch (e) {
      showError(e.message || String(e));
    }
  }

  function resetForm() {
    if (editId) editId.value = "";
    if (titleEl) titleEl.value = "";
    if (titleLabelEl) titleLabelEl.value = "";
    if (textLabelEl) textLabelEl.value = "";
    if (youtubeUrlsEl) youtubeUrlsEl.value = "";
    if (imagesInput) imagesInput.value = "";
    if (bodyEl) bodyEl.value = "";
    existingImages = [];
    pendingNewImages = [];
    updateYoutubeHint();
    renderImagePreviews();
  }

  if (youtubeUrlsEl) {
    youtubeUrlsEl.addEventListener("input", updateYoutubeHint);
  }

  if (imagesInput) {
    imagesInput.addEventListener("change", async () => {
      try {
        const more = await readFilesAsDataUrls(imagesInput.files);
        pendingNewImages = pendingNewImages.concat(more);
        imagesInput.value = "";
        renderImagePreviews();
      } catch (e) {
        showError(e.message || String(e));
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (msg) {
        msg.textContent = "";
        msg.className = "msg";
      }
      const title = (document.getElementById("title")?.value || "").trim();
      const body = (document.getElementById("body")?.value || "").trim();
      let title_label = (document.getElementById("title-label")?.value || "").trim();
      let text_label = (document.getElementById("text-label")?.value || "").trim();
      if (!title_label) title_label = title;
      if (!text_label) {
        const line = body
          .split("\n")
          .map((s) => s.trim())
          .find(Boolean);
        text_label = (line || body.slice(0, 80) || "Агуулга").slice(0, 255);
      }
      const youtube_urls = parseYoutubeLines();
      const idRaw = (document.getElementById("edit-id")?.value || "").trim();
      const id = idRaw ? Number(idRaw) : null;
      try {
        const imgEl = document.getElementById("images");
        const fromInput = await readFilesAsDataUrls(
          imgEl && "files" in imgEl ? imgEl.files : null
        );
        const images = [...existingImages, ...pendingNewImages, ...fromInput];
        if (imgEl && "value" in imgEl) imgEl.value = "";
        pendingNewImages = [];
        const payload = {
          title,
          title_label,
          text_label,
          titleLabel: title_label,
          textLabel: text_label,
          body,
          youtube_urls,
          youtubeUrls: youtube_urls,
          images,
        };
        if (id) {
          await window.api.request(`/posts/${id}`, {
            method: "PUT",
            body: payload,
          });
        } else {
          await window.api.request("/posts", {
            method: "POST",
            body: payload,
          });
        }
        await loadTable();
        resetForm();
        if (msg) {
          msg.textContent = "Хадгалагдлаа.";
          msg.className = "msg success";
        }
      } catch (err) {
        showError(err.data?.error || err.message || "Алдаа");
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      resetForm();
    });
  }

  checkAuth().then((ok) => {
    if (ok) {
      updateYoutubeHint();
      renderImagePreviews();
      loadTable();
    }
  });
})();
