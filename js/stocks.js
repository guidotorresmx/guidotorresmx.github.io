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

  const statusDot = document.getElementById("st-status-dot");
  const statusText = document.getElementById("st-status-text");
  const configToggle = document.getElementById("st-config-toggle");
  const signOutBtn = document.getElementById("st-signout-btn");
  const endpointDrawer = document.getElementById("st-endpoint-drawer");
  const sbUrlInput = document.getElementById("st-sb-url");
  const urlReset = document.getElementById("st-url-reset");

  const authView = document.getElementById("st-auth-view");
  const protectedView = document.getElementById("st-protected-view");
  const tabSignin = document.getElementById("st-tab-signin");
  const tabSignup = document.getElementById("st-tab-signup");
  const authForm = document.getElementById("st-auth-form");
  const emailInput = document.getElementById("st-email");
  const passwordInput = document.getElementById("st-password");
  const authSubmit = document.getElementById("st-auth-submit");
  const authFeedback = document.getElementById("st-auth-feedback");
  const cfOidcBtn = document.getElementById("st-cf-oidc-btn");
  const embedFrame = document.getElementById("st-embed-frame");

  let authMode = "signin";
  let client = null;
  let currentSession = null;

  const getGatewayUrl = () => {
    const stored = localStorage.getItem(SB_KEY);
    // Migrate legacy placeholder URL to live api.guidotorres.mx tunnel
    if (stored === "https://supabase.guidotorres.mx") {
      localStorage.removeItem(SB_KEY);
      return DEFAULT_SB;
    }
    return (stored || DEFAULT_SB).replace(/\/+$/, "");
  };

  const setStatus = (state, text) => {
    statusDot.className = `gb-status-dot is-${state}`;
    statusText.textContent = text;
  };

  const sendAuthToIframe = () => {
    if (!currentSession || !embedFrame || !embedFrame.contentWindow) return;
    try {
      const targetOrigin = new URL(getGatewayUrl()).origin;
      embedFrame.contentWindow.postMessage(
        {
          type: "STOCK_AUTH",
          accessToken: currentSession.access_token,
          apiKey: SUPABASE_ANON_KEY,
        },
        targetOrigin
      );
    } catch {
      // Ignore invalid URL
    }
  };

  const mountEmbed = () => {
    const gw = getGatewayUrl();
    const desiredSrc = `${gw}/stock/v1/embed?apikey=${encodeURIComponent(
      SUPABASE_ANON_KEY
    )}&view=overview&embed=1`;
    if (embedFrame.getAttribute("src") !== desiredSrc) {
      embedFrame.setAttribute("src", desiredSrc);
    } else {
      sendAuthToIframe();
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
      mountEmbed();
    } else {
      embedFrame.setAttribute("src", "about:blank");
      setStatus("pending", "Sign in required to access Stock Analysis Lab");
    }
    window.dispatchEvent(new CustomEvent("gt:auth-changed", { detail: { session } }));
  };

  const initClient = () => {
    const sb = getGatewayUrl();
    sbUrlInput.value = sb;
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
      currentSession = session;
      if (session) {
        sendAuthToIframe();
      }
    });
    return client;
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

  window.addEventListener("message", (event) => {
    try {
      const expectedOrigin = new URL(getGatewayUrl()).origin;
      if (event.origin !== expectedOrigin || !event.data) return;
      if (event.data.type === "STOCK_EMBED_READY") {
        sendAuthToIframe();
      } else if (
        event.data.type === "STOCK_EMBED_RESIZE" &&
        typeof event.data.height === "number" &&
        event.data.height > 200
      ) {
        embedFrame.style.height = `${Math.ceil(event.data.height)}px`;
      }
    } catch {
      // Ignore
    }
  });

  embedFrame.addEventListener("load", () => {
    sendAuthToIframe();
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

  configToggle.addEventListener("click", () => {
    const nextHidden = !endpointDrawer.hidden;
    endpointDrawer.hidden = nextHidden;
    configToggle.setAttribute("aria-expanded", String(!nextHidden));
  });

  endpointDrawer.addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.setItem(SB_KEY, sbUrlInput.value.trim().replace(/\/+$/, ""));
    endpointDrawer.hidden = true;
    configToggle.setAttribute("aria-expanded", "false");
    boot();
  });

  urlReset.addEventListener("click", () => {
    localStorage.removeItem(SB_KEY);
    endpointDrawer.hidden = true;
    configToggle.setAttribute("aria-expanded", "false");
    boot();
  });

  async function boot() {
    if (!initClient()) return;
    try {
      const { data } = await client.auth.getSession();
      renderAuthState(data.session);
    } catch {
      setStatus("error", "Gateway unreachable");
    }
  }

  boot();
})();
