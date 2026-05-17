(function () {
  const form = document.getElementById("login-form");
  const msg = document.getElementById("login-msg");
  if (!form || !window.api) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    msg.className = "msg";
    const username = (document.getElementById("username") || {}).value || "";
    const password = (document.getElementById("password") || {}).value || "";
    try {
      await window.api.request("/auth/login", {
        method: "POST",
        body: { username: username.trim(), password },
      });
      msg.textContent = "Амжилттай нэвтэрлээ.";
      msg.classList.add("success");
      window.location.href = "admin.html";
    } catch (err) {
      msg.textContent = err.data?.error || err.message || "Алдаа гарлаа.";
      msg.classList.add("error");
    }
  });
})();
