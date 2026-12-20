(function () {
  const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk2MjMwMDk0LCJleHAiOjIxMTE1OTAwOTR9.3foyGCEt1XQpobPZf9H7b2nxK2odqsNizkx8bLVjU8g";

  const SB_KEY = "guidotorres_supabase_url";
  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname.startsWith("192.168.");

  const DEFAULT_SB = isLocalHost
    ? "http://192.168.1.217:8000"
    : "https://supabase.guidotorres.mx";

  const sbUrl = (localStorage.getItem(SB_KEY) || DEFAULT_SB).replace(/\/$/, "");

  const statusDot = document.getElementById("cb-status-dot");
  const statusText = document.getElementById("cb-status-text");
  const authGate = document.getElementById("cb-auth-gate");
  const appEl = document.getElementById("cb-app");
  const formEl = document.getElementById("cb-form");
  const urlInput = document.getElementById("cb-url");
  const modeSelect = document.getElementById("cb-mode");
  const qualitySelect = document.getElementById("cb-quality");
  const submitBtn = document.getElementById("cb-submit");
  const resultEl = document.getElementById("cb-result");

  let currentSession = null;

  function setStatus(ok, text) {
    if (statusDot) statusDot.classList.toggle("is-online", ok);
    if (statusText) statusText.textContent = text;
  }

  function renderResult(data) {
    if (data.status === "tunnel" || data.status === "redirect") {
      const label = data.filename ? `Download ${data.filename}` : "Download file";
      resultEl.innerHTML = `<a class="gb-mini-btn" href="${data.url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
      window.open(data.url, "_blank", "noopener,noreferrer");
      return;
    }

    if (data.status === "picker" && Array.isArray(data.picker)) {
      const items = data.picker
        .map(
          (item, idx) =>
            `<div class="cb-picker-item">
              <span style="opacity:0.75;font-size:0.82rem">${item.type || "media"} #${idx + 1}</span>
              <a class="gb-mini-btn" href="${item.url}" target="_blank" rel="noopener noreferrer">Download ↗</a>
            </div>`
        )
        .join("");
      resultEl.innerHTML = `<div class="cb-picker">${items}</div>`;
      return;
    }

    const errCode = data?.error?.code || data?.detail || data?.status || "Unknown error";
    resultEl.innerHTML = `<span style="color:#f58a78">${errCode}</span>`;
  }

  async function init() {
    if (!window.supabase || !window.supabase.createClient) {
      setStatus(false, "Supabase client failed to load.");
      return;
    }

    const client = window.supabase.createClient(sbUrl, SUPABASE_ANON_KEY);
    const { data } = await client.auth.getSession();
    currentSession = data?.session || null;

    if (!currentSession) {
      setStatus(false, "Not signed in");
      authGate.hidden = false;
      appEl.hidden = true;
      return;
    }

    setStatus(true, `Signed in as ${currentSession.user.email}`);
    authGate.hidden = true;
    appEl.hidden = false;

    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mediaUrl = urlInput.value.trim();
      if (!mediaUrl) return;

      submitBtn.disabled = true;
      resultEl.textContent = "Processing...";
      try {
        const resp = await fetch(`${sbUrl}/cobalt/v1/`, {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${currentSession.access_token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: mediaUrl,
            downloadMode: modeSelect.value,
            videoQuality: qualitySelect.value,
          }),
        });
        const payload = await resp.json().catch(() => ({}));
        renderResult(payload);
      } catch (err) {
        resultEl.innerHTML = `<span style="color:#f58a78">${err.message}</span>`;
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
