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
    : "https://api.guidotorres.mx";

  const getGatewayUrl = () => {
    const stored = localStorage.getItem(SB_KEY);
    if (stored === "https://supabase.guidotorres.mx") {
      localStorage.removeItem(SB_KEY);
      return DEFAULT_SB;
    }
    return (stored || DEFAULT_SB).replace(/\/+$/, "");
  };

  const sbUrl = getGatewayUrl();

  const statusDot = document.getElementById("cb-status-dot");
  const statusText = document.getElementById("cb-status-text");
  const authGate = document.getElementById("cb-auth-gate");
  const signInBtn = document.getElementById("cb-signin-btn");
  const appEl = document.getElementById("cb-app");
  const formEl = document.getElementById("cb-form");
  const urlInput = document.getElementById("cb-url");
  const modeSelect = document.getElementById("cb-mode");
  const qualitySelect = document.getElementById("cb-quality");
  const videoFormatSelect = document.getElementById("cb-video-format");
  const audioFormatSelect = document.getElementById("cb-audio-format");
  const clipStartInput = document.getElementById("cb-clip-start");
  const clipEndInput = document.getElementById("cb-clip-end");
  const sponsorBlockSelect = document.getElementById("cb-sponsorblock");
  const customNameInput = document.getElementById("cb-custom-name");
  const subsField = document.getElementById("cb-subs-field");
  const embedSubsCheck = document.getElementById("cb-embed-subs");
  const subLangInput = document.getElementById("cb-sub-lang");
  const embedMetaCheck = document.getElementById("cb-embed-meta");
  const embedThumbCheck = document.getElementById("cb-embed-thumb");
  const submitBtn = document.getElementById("cb-submit");
  const resultEl = document.getElementById("cb-result");

  let client = null;
  let currentSession = null;

  function setStatus(state, text) {
    if (statusDot) statusDot.className = `gb-status-dot is-${state}`;
    if (statusText) statusText.textContent = text;
  }

  function syncModeControls() {
    const isAudio = modeSelect.value === "audio";
    qualitySelect.hidden = isAudio;
    videoFormatSelect.hidden = isAudio;
    audioFormatSelect.hidden = !isAudio;
    if (subsField) subsField.hidden = isAudio;
  }

  function applySession(session) {
    currentSession = session || null;
    if (!currentSession) {
      setStatus("off", "Not signed in");
      authGate.hidden = false;
      appEl.hidden = true;
      return;
    }
    setStatus("ok", `Signed in as ${currentSession.user.email}`);
    authGate.hidden = true;
    appEl.hidden = false;
  }

  function triggerDownload(url, filename) {
    const a = document.createElement("a");
    a.href = url;
    if (filename) a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function renderResult(data) {
    if (data.status === "tunnel" || data.status === "redirect") {
      const label = data.filename ? `Download ${data.filename}` : "Download file";
      resultEl.innerHTML = `<a class="gb-mini-btn" href="${data.url}"${data.filename ? ` download="${data.filename}"` : ""}>${label}</a>`;
      triggerDownload(data.url, data.filename);
      return;
    }

    const errCode = data?.error?.code || data?.detail || data?.status || "Unknown error";
    resultEl.innerHTML = `<span style="color:#f58a78">${errCode}</span>`;
  }

  async function init() {
    if (!window.supabase || !window.supabase.createClient) {
      setStatus("err", "Supabase client failed to load.");
      return;
    }

    syncModeControls();
    modeSelect.addEventListener("change", syncModeControls);

    client = window.__gtSupabaseClient || window.supabase.createClient(sbUrl, SUPABASE_ANON_KEY);
    window.__gtSupabaseClient = client;

    client.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    window.addEventListener("gt:auth-changed", (e) => {
      if (e.detail && "session" in e.detail) {
        applySession(e.detail.session);
      }
    });

    if (signInBtn) {
      signInBtn.addEventListener("click", async () => {
        signInBtn.disabled = true;
        try {
          const redirectTo = window.location.origin + window.location.pathname;
          await client.auth.signInWithOAuth({
            provider: "custom:cloudflare",
            options: {
              redirectTo,
              scopes: "openid email profile",
            },
          });
        } catch {
          signInBtn.disabled = false;
        }
      });
    }

    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      const mediaUrl = urlInput.value.trim();
      if (!mediaUrl || !currentSession) return;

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
            videoFormat: videoFormatSelect.value,
            audioFormat: audioFormatSelect.value,
            clipStart: clipStartInput.value.trim(),
            clipEnd: clipEndInput.value.trim(),
            sponsorBlock: sponsorBlockSelect.value,
            customName: customNameInput.value.trim(),
            embedSubs: embedSubsCheck.checked,
            subLang: subLangInput.value.trim() || "en",
            embedMetadata: embedMetaCheck.checked,
            embedThumbnail: embedThumbCheck.checked,
          }),
        });
        let payload = await resp.json().catch(() => ({}));
        if (payload.status === "processing" && payload.job_id) {
          resultEl.textContent = "Downloading & processing on astrea...";
          const jobId = payload.job_id;
          while (payload.status === "processing") {
            await new Promise((r) => setTimeout(r, 2500));
            const poll = await fetch(`${sbUrl}/cobalt/v1/jobs/${encodeURIComponent(jobId)}`, {
              headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${currentSession.access_token}`,
                Accept: "application/json",
              },
            });
            payload = await poll.json().catch(() => ({ status: "error", detail: "Polling failed" }));
          }
        }
        renderResult(payload);
      } catch (err) {
        resultEl.innerHTML = `<span style="color:#f58a78">${err.message}</span>`;
      } finally {
        submitBtn.disabled = false;
      }
    });

    const { data } = await client.auth.getSession();
    applySession(data?.session || null);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
