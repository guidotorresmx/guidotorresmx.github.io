(function () {
  const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk2MjMwMDk0LCJleHAiOjIxMTE1OTAwOTR9.3foyGCEt1XQpobPZf9H7b2nxK2odqsNizkx8bLVjU8g";
  const STORAGE_KEY = "guidotorres_supabase_url";

  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname.startsWith("192.168.");

  const DEFAULT_URL = isLocalHost
    ? "http://192.168.1.217:8000"
    : "https://supabase.guidotorres.mx";

  const statusDot = document.getElementById("gb-status-dot");
  const statusText = document.getElementById("gb-status-text");
  const endpointLabel = document.getElementById("gb-endpoint-label");
  const configToggle = document.getElementById("gb-config-toggle");
  const endpointDrawer = document.getElementById("gb-endpoint-drawer");
  const urlInput = document.getElementById("gb-url-input");
  const urlReset = document.getElementById("gb-url-reset");
  const refreshBtn = document.getElementById("gb-refresh-btn");

  const form = document.getElementById("gb-form");
  const nameInput = document.getElementById("gb-name");
  const tagSelect = document.getElementById("gb-tag");
  const messageInput = document.getElementById("gb-message");
  const charCount = document.getElementById("gb-char-count");
  const submitBtn = document.getElementById("gb-submit-btn");
  const feedbackEl = document.getElementById("gb-form-feedback");
  const entriesEl = document.getElementById("gb-entries");
  const filtersEl = document.getElementById("gb-filters");

  let activeTag = "all";
  let cachedRows = [];
  let client = null;

  const getUrl = () => {
    const queryParam = new URLSearchParams(window.location.search).get("api");
    if (queryParam) {
      localStorage.setItem(STORAGE_KEY, queryParam);
    }
    return (localStorage.getItem(STORAGE_KEY) || DEFAULT_URL).replace(/\/+$/, "");
  };

  const setStatus = (state, text) => {
    statusDot.className = `gb-status-dot is-${state}`;
    statusText.textContent = text;
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const formatTime = (iso) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const initClient = () => {
    const url = getUrl();
    endpointLabel.textContent = url;
    urlInput.value = url;

    if (!window.supabase || !window.supabase.createClient) {
      setStatus("error", "Supabase JS SDK failed to load");
      return null;
    }

    client = window.supabase.createClient(url, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
    return client;
  };

  const renderEntries = () => {
    const filtered =
      activeTag === "all"
        ? cachedRows
        : cachedRows.filter((r) => (r.tag || "visitor") === activeTag);

    if (!filtered.length) {
      entriesEl.innerHTML = `<p class="gb-empty">No notes yet${
        activeTag === "all" ? "" : ` for tag "${escapeHtml(activeTag)}"`
      }. Be the first to sign!</p>`;
      return;
    }

    entriesEl.innerHTML = filtered
      .map(
        (row) => `
      <article class="gb-entry">
        <div class="gb-entry-head">
          <div class="gb-entry-author">
            <strong>${escapeHtml(row.name)}</strong>
            <span class="gb-tag">${escapeHtml(row.tag || "visitor")}</span>
          </div>
          <time class="gb-entry-time" datetime="${escapeHtml(
            row.created_at
          )}">${escapeHtml(formatTime(row.created_at))}</time>
        </div>
        <p class="gb-entry-body">${escapeHtml(row.message)}</p>
      </article>`
      )
      .join("");
  };

  const loadEntries = async () => {
    if (!client) initClient();
    if (!client) return;

    setStatus("pending", "Syncing with astrea...");
    try {
      const { data, error } = await client
        .from("guestbook")
        .select("id, name, message, tag, created_at")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      cachedRows = data || [];
      renderEntries();
      setStatus("online", `Connected · ${cachedRows.length} note(s)`);
    } catch (err) {
      setStatus("error", "Supabase unreachable");
      entriesEl.innerHTML = `
        <div class="gb-offline">
          <p><strong>Could not reach Supabase at <code>${escapeHtml(
            getUrl()
          )}</code>.</strong></p>
          <p>${escapeHtml(err.message || "Network or TLS error")}</p>
          <p class="gb-offline-hint">If your server is still starting or using a different HTTPS tunnel URL, click <strong>Endpoint</strong> above to update it.</p>
        </div>`;
    }
  };

  messageInput.addEventListener("input", () => {
    charCount.textContent = `${messageInput.value.length} / 400`;
  });

  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".gb-filter");
    if (!btn) return;
    activeTag = btn.dataset.tag || "all";
    filtersEl.querySelectorAll(".gb-filter").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
    });
    renderEntries();
  });

  configToggle.addEventListener("click", () => {
    const nextHidden = !endpointDrawer.hidden;
    endpointDrawer.hidden = nextHidden;
    configToggle.setAttribute("aria-expanded", String(!nextHidden));
  });

  endpointDrawer.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleaned = urlInput.value.trim().replace(/\/+$/, "");
    if (!cleaned) return;
    localStorage.setItem(STORAGE_KEY, cleaned);
    client = null;
    endpointDrawer.hidden = true;
    configToggle.setAttribute("aria-expanded", "false");
    loadEntries();
  });

  urlReset.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    client = null;
    endpointDrawer.hidden = true;
    configToggle.setAttribute("aria-expanded", "false");
    loadEntries();
  });

  refreshBtn.addEventListener("click", loadEntries);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!client) initClient();
    if (!client) return;

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    const tag = tagSelect.value;

    if (!name || !message) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Posting...";
    feedbackEl.textContent = "";
    feedbackEl.className = "gb-form-feedback";

    try {
      const { error } = await client
        .from("guestbook")
        .insert([{ name, message, tag }]);

      if (error) throw error;

      messageInput.value = "";
      charCount.textContent = "0 / 400";
      feedbackEl.textContent = "Note posted to PostgreSQL on astrea!";
      feedbackEl.classList.add("is-ok");
      await loadEntries();
    } catch (err) {
      feedbackEl.textContent = err.message || "Failed to post message.";
      feedbackEl.classList.add("is-err");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Post Message";
    }
  });

  initClient();
  loadEntries();
})();
