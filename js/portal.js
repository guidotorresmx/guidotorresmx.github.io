(function () {
  const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk2MjMwMDk0LCJleHAiOjIxMTE1OTAwOTR9.3foyGCEt1XQpobPZf9H7b2nxK2odqsNizkx8bLVjU8g";

  const SB_KEY = "guidotorres_supabase_url";
  const API_KEY = "guidotorres_local_api_url";

  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname.startsWith("192.168.");

  const DEFAULT_SB = isLocalHost
    ? "http://192.168.1.217:8000"
    : "https://api.guidotorres.mx";
  const DEFAULT_API = isLocalHost
    ? "http://192.168.1.217:3001"
    : "https://api.guidotorres.mx";

  const statusDot = document.getElementById("pt-status-dot");
  const statusText = document.getElementById("pt-status-text");
  const configToggle = document.getElementById("pt-config-toggle");
  const signOutBtn = document.getElementById("pt-signout-btn");
  const endpointDrawer = document.getElementById("pt-endpoint-drawer");
  const sbUrlInput = document.getElementById("pt-sb-url");
  const apiUrlInput = document.getElementById("pt-api-url");
  const urlReset = document.getElementById("pt-url-reset");

  const authView = document.getElementById("pt-auth-view");
  const protectedView = document.getElementById("pt-protected-view");
  const tabSignin = document.getElementById("pt-tab-signin");
  const tabSignup = document.getElementById("pt-tab-signup");
  const authForm = document.getElementById("pt-auth-form");
  const emailInput = document.getElementById("pt-email");
  const passwordInput = document.getElementById("pt-password");
  const authSubmit = document.getElementById("pt-auth-submit");
  const authFeedback = document.getElementById("pt-auth-feedback");
  const cfOidcBtn = document.getElementById("pt-cf-oidc-btn");

  const statsGrid = document.getElementById("pt-stats-grid");
  const refreshStatsBtn = document.getElementById("pt-refresh-stats");
  const noteForm = document.getElementById("pt-note-form");
  const noteTitle = document.getElementById("pt-note-title");
  const noteBody = document.getElementById("pt-note-body");
  const noteSubmit = document.getElementById("pt-note-submit");
  const noteFeedback = document.getElementById("pt-note-feedback");
  const notesList = document.getElementById("pt-notes-list");
  const refreshNotesBtn = document.getElementById("pt-refresh-notes");

  let authMode = "signin";
  let client = null;
  let currentSession = null;

  const getUrls = () => {
    const storedSb = localStorage.getItem(SB_KEY);
    if (storedSb === "https://supabase.guidotorres.mx") {
      localStorage.removeItem(SB_KEY);
    }
    return {
      sb: (localStorage.getItem(SB_KEY) || DEFAULT_SB).replace(/\/+$/, ""),
      api: (localStorage.getItem(API_KEY) || DEFAULT_API).replace(/\/+$/, ""),
    };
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

  const formatUptime = (sec) => {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m`;
  };

  const initClient = () => {
    const { sb, api } = getUrls();
    sbUrlInput.value = sb;
    apiUrlInput.value = api;
    if (window.__gtSupabaseClient) {
      client = window.__gtSupabaseClient;
      return client;
    }
    if (!window.supabase || !window.supabase.createClient) {
      setStatus("error", "Supabase SDK failed to load");
      return null;
    }
    client = window.supabase.createClient(sb, SUPABASE_ANON_KEY);
    window.__gtSupabaseClient = client;
    client.auth.onAuthStateChange((_event, session) => {
      if (session) renderAuthState(session);
    });
    return client;
  };

  const loadServerStats = async () => {
    if (!currentSession) return;
    const { api } = getUrls();
    statsGrid.innerHTML = `<p class="gb-empty">Loading live metrics from ${escapeHtml(
      api
    )}...</p>`;
    try {
      const res = await fetch(`${api}/api/server-stats`, {
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      const s = data.server;
      statsGrid.innerHTML = `
        <div class="pt-stat"><span>Host</span><strong>${escapeHtml(s.hostname)}</strong></div>
        <div class="pt-stat"><span>Uptime</span><strong>${escapeHtml(formatUptime(s.uptime_seconds))}</strong></div>
        <div class="pt-stat"><span>Load Avg</span><strong>${escapeHtml(s.load_avg.join(" / "))}</strong></div>
        <div class="pt-stat"><span>Memory</span><strong>${s.memory_mb.used} / ${s.memory_mb.total} MB</strong></div>
        <div class="pt-stat"><span>Disk /</span><strong>${s.disk_gb.used} / ${s.disk_gb.total} GB</strong></div>
        <div class="pt-stat"><span>Supabase</span><strong>${s.supabase_healthy ? "Healthy" : "Degraded"}</strong></div>
      `;
    } catch (err) {
      statsGrid.innerHTML = `<div class="gb-offline">Could not reach local API at <code>${escapeHtml(
        api
      )}</code>: ${escapeHtml(err.message)}</div>`;
    }
  };

  const loadPrivateNotes = async () => {
    if (!client || !currentSession) return;
    notesList.innerHTML = `<p class="gb-empty">Loading private notes...</p>`;
    try {
      const { data, error } = await client
        .from("private_notes")
        .select("id, title, body, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;

      if (!data || !data.length) {
        notesList.innerHTML = `<p class="gb-empty">No private notes yet. Create one on the left!</p>`;
        return;
      }

      notesList.innerHTML = data
        .map(
          (note) => `
        <article class="gb-entry">
          <div class="gb-entry-head">
            <strong>${escapeHtml(note.title)}</strong>
            <button type="button" class="gb-mini-btn pt-del-btn" data-id="${note.id}">Delete</button>
          </div>
          <p class="gb-entry-body">${escapeHtml(note.body)}</p>
        </article>`
        )
        .join("");
    } catch (err) {
      notesList.innerHTML = `<div class="gb-offline">${escapeHtml(err.message)}</div>`;
    }
  };

  const renderAuthState = (session) => {
    currentSession = session;
    const loggedIn = Boolean(session && session.user);
    authView.hidden = loggedIn;
    protectedView.hidden = !loggedIn;
    signOutBtn.hidden = !loggedIn;

    if (loggedIn) {
      setStatus("online", `Signed in as ${session.user.email}`);
      loadServerStats();
      loadPrivateNotes();
    } else {
      setStatus("pending", "Sign in required to access private content");
    }
    window.dispatchEvent(new CustomEvent("gt:auth-changed", { detail: { session } }));
  };

  window.addEventListener("gt:auth-changed", (e) => {
    if (!e.detail || !("session" in e.detail)) return;
    const nextSession = e.detail.session;
    const nextToken = nextSession ? nextSession.access_token : "";
    const prevToken = currentSession ? currentSession.access_token : "";
    if (nextToken !== prevToken) {
      renderAuthState(nextSession);
    }
  });

  if (cfOidcBtn) {
    cfOidcBtn.addEventListener("click", async () => {
      if (!client) initClient();
      if (!client) return;
      cfOidcBtn.disabled = true;
      authFeedback.textContent = "";
      authFeedback.className = "gb-form-feedback";
      try {
        const redirectTo = window.location.origin + window.location.pathname;
        const { error } = await client.auth.signInWithOAuth({
          provider: "custom:cloudflare",
          options: {
            redirectTo,
            scopes: "openid email profile",
          },
        });
        if (error) throw error;
      } catch (err) {
        authFeedback.textContent =
          err.message || "Cloudflare OIDC sign-in failed.";
        authFeedback.classList.add("is-err");
        cfOidcBtn.disabled = false;
      }
    });
  }

  tabSignin.addEventListener("click", () => {
    authMode = "signin";
    tabSignin.classList.add("is-active");
    tabSignup.classList.remove("is-active");
    authSubmit.textContent = "Sign In";
    authFeedback.textContent = "";
  });

  tabSignup.addEventListener("click", () => {
    authMode = "signup";
    tabSignup.classList.add("is-active");
    tabSignin.classList.remove("is-active");
    authSubmit.textContent = "Create Account";
    authFeedback.textContent = "";
  });

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!client) initClient();
    if (!client) return;

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    authSubmit.disabled = true;
    authFeedback.textContent = "";
    authFeedback.className = "gb-form-feedback";

    try {
      const res =
        authMode === "signup"
          ? await client.auth.signUp({ email, password })
          : await client.auth.signInWithPassword({ email, password });

      if (res.error) throw res.error;

      if (authMode === "signup" && !res.data.session) {
        authFeedback.textContent =
          "Account created! Check your email to confirm (or disable email confirm in Supabase Studio).";
        authFeedback.classList.add("is-ok");
      } else if (res.data.session) {
        renderAuthState(res.data.session);
      }
    } catch (err) {
      authFeedback.textContent = err.message || "Authentication failed.";
      authFeedback.classList.add("is-err");
    } finally {
      authSubmit.disabled = false;
    }
  });

  signOutBtn.addEventListener("click", async () => {
    if (!client) return;
    await client.auth.signOut();
    renderAuthState(null);
  });

  noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!client || !currentSession) return;
    const title = noteTitle.value.trim();
    const body = noteBody.value.trim();
    if (!title || !body) return;

    noteSubmit.disabled = true;
    noteFeedback.textContent = "";
    noteFeedback.className = "gb-form-feedback";
    try {
      const { error } = await client
        .from("private_notes")
        .insert([{ title, body }]);
      if (error) throw error;
      noteTitle.value = "";
      noteBody.value = "";
      noteFeedback.textContent = "Saved to Postgres!";
      noteFeedback.classList.add("is-ok");
      await loadPrivateNotes();
    } catch (err) {
      noteFeedback.textContent = err.message || "Failed to save note.";
      noteFeedback.classList.add("is-err");
    } finally {
      noteSubmit.disabled = false;
    }
  });

  notesList.addEventListener("click", async (e) => {
    const btn = e.target.closest(".pt-del-btn");
    if (!btn || !client) return;
    const id = Number(btn.dataset.id);
    if (!id) return;
    await client.from("private_notes").delete().eq("id", id);
    await loadPrivateNotes();
  });

  configToggle.addEventListener("click", () => {
    const nextHidden = !endpointDrawer.hidden;
    endpointDrawer.hidden = nextHidden;
    configToggle.setAttribute("aria-expanded", String(!nextHidden));
  });

  endpointDrawer.addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.setItem(SB_KEY, sbUrlInput.value.trim().replace(/\/+$/, ""));
    localStorage.setItem(API_KEY, apiUrlInput.value.trim().replace(/\/+$/, ""));
    endpointDrawer.hidden = true;
    configToggle.setAttribute("aria-expanded", "false");
    boot();
  });

  urlReset.addEventListener("click", () => {
    localStorage.removeItem(SB_KEY);
    localStorage.removeItem(API_KEY);
    endpointDrawer.hidden = true;
    configToggle.setAttribute("aria-expanded", "false");
    boot();
  });

  refreshStatsBtn.addEventListener("click", loadServerStats);
  refreshNotesBtn.addEventListener("click", loadPrivateNotes);

  async function boot() {
    if (!initClient()) return;
    try {
      const { data } = await client.auth.getSession();
      renderAuthState(data.session);
    } catch {
      setStatus("error", "Supabase unreachable");
    }
  }

  boot();
})();
