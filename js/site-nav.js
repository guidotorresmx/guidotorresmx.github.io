/**
 * Canonical Shared Navbar Web Component (<site-nav>) for guidotorres.mx
 *
 * Usage:
 *   <site-nav></site-nav>
 *   <site-nav active="tools"></site-nav>
 *   <site-nav active="remates"></site-nav>
 *   <site-nav base="."></site-nav>
 */
(function () {
  const PROD_ORIGIN = "https://www.guidotorres.mx";
  const MAIN_REPO_KEYS = new Set(["video", "tools", "guestbook", "portal", "stocks", "book", "downloader"]);

  const NAV_CATEGORIES = [
    {
      id: "profile",
      label: "Profile",
      items: [
        {
          key: "about",
          title: "About",
          desc: "Background & engineering focus",
          path: "blog/about/",
        },
        {
          key: "resume",
          title: "Resume",
          desc: "Experience, skills & PDF",
          path: "resume/",
        },
      ],
    },
    {
      id: "content",
      label: "Content",
      items: [
        {
          key: "blog",
          title: "Blog",
          desc: "Technical writing & notes",
          path: "blog/",
        },
        {
          key: "video",
          title: "Video",
          desc: "Kant, constructivism & Matrix",
          path: "video/",
        },
      ],
    },
    {
      id: "projects",
      label: "Projects",
      items: [
        {
          key: "tools",
          title: "Tools",
          desc: "Developer utilities hub",
          path: "tools/",
        },
        {
          key: "demo",
          title: "Demo",
          desc: "Interactive grid shader",
          path: "landing/",
        },
        {
          key: "remates",
          title: "Remates Ags",
          desc: "Mapa y tabla del POE Aguascalientes",
          path: "remates-aguascalientes/",
        },
        {
          key: "guestbook",
          title: "Guestbook",
          desc: "Live Supabase visitor wall",
          path: "guestbook/",
        },
        {
          key: "portal",
          title: "Portal",
          desc: "Private vault & server metrics",
          path: "portal/",
        },
        {
          key: "stocks",
          title: "Stocks",
          desc: "Private quant, GEX & valuation lab",
          path: "stocks/",
        },
        {
          key: "book",
          title: "Book",
          desc: "Schedule a 1:1 meeting",
          path: "book/",
        },
        {
          key: "downloader",
          title: "Downloader",
          desc: "Private media downloader",
          path: "downloader/",
        },
      ],
    },
  ];

  const LOGO_SVG = `
    <svg id="logo-brand" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 411" aria-hidden="true">
      <g id="gt">
        <path fill="#f58a78" d="M387.42,93,491.91,57.74a11.88,11.88,0,0,0,7.46-15.06l-6.68-19.82a11.88,11.88,0,0,0-15.06-7.46L361.88,54.45,319.54,68.73,256.35,90.05a11.75,11.75,0,0,1-10.94-1.77C204.61,56.67,152.94,44.77,104.74,61c-81.84,27.61-122.6,125.81-91,219.34S137.17,427.34,219,399.73c32.74-11,58.88-33.39,76.46-62.2,5.22-8.54,18.11-6.95,21.3,2.53h0a11.88,11.88,0,0,0,15.06,7.46l19.82-6.68a11.88,11.88,0,0,0,7.46-15.06L309.57,179a11.88,11.88,0,0,0-15.06-7.46L147.68,221a11.88,11.88,0,0,0-7.46,15.06l6.68,19.82A11.88,11.88,0,0,0,162,263.36l98.36-33.18A11.87,11.87,0,0,1,276,241c1.4,53.45-25.76,101-71.29,116.41-58.45,19.72-125-21.16-148.69-91.3s4.54-143,63-162.72c39.84-13.44,83.45,1.27,114.68,34.21a11.87,11.87,0,0,0,12.39,3.09l37.35-12.6,39.13-13.2a11.88,11.88,0,0,1,15.05,7.46l39.05,115.75L430,396.17a11.88,11.88,0,0,0,15.06,7.46l19.82-6.69a11.87,11.87,0,0,0,7.46-15.05L419,223.8,380,108A11.88,11.88,0,0,1,387.42,93Z"/>
      </g>
      <g id="arrow1">
        <path fill="#9477f5" d="M112.16,292.7l6.69,19.82A11.88,11.88,0,0,0,133.9,320l104.5-35.25a11.88,11.88,0,0,1,15.06,7.46l35.25,104.49a11.88,11.88,0,0,0,15.05,7.46l19.83-6.68a11.89,11.89,0,0,0,7.46-15.06L281.51,235.57a11.88,11.88,0,0,0-15.05-7.46L119.62,277.64A11.88,11.88,0,0,0,112.16,292.7Z"/>
      </g>
      <g id="arrow2">
        <path fill="#825ff5" d="M168.27,179.46,175,199.28a11.88,11.88,0,0,0,15,7.46l104.5-35.25A11.88,11.88,0,0,1,309.57,179l35.25,104.49a11.88,11.88,0,0,0,15.05,7.46l19.83-6.68a11.9,11.9,0,0,0,7.46-15.06L337.62,122.33a11.88,11.88,0,0,0-15.05-7.46L175.73,164.4A11.88,11.88,0,0,0,168.27,179.46Z"/>
      </g>
      <g id="arrow3">
        <path fill="#7047f5" d="M443.26,155.92,393.73,9.09a11.88,11.88,0,0,0-15.06-7.46L271.33,37.84,231.84,51.16a11.88,11.88,0,0,0-7.46,15.06l3.4,10.08a174.84,174.84,0,0,1,17.63,12,11.75,11.75,0,0,0,10.94,1.77L300.08,75.3l50.54-17a11.87,11.87,0,0,1,15.05,7.46L400.93,170.2A11.87,11.87,0,0,0,416,177.66L435.81,171A11.88,11.88,0,0,0,443.26,155.92Z"/>
      </g>
    </svg>
  `;

  const CHEVRON_SVG = `
    <svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  `;

  const inferActiveKey = () => {
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith("/video")) return "video";
    if (path.startsWith("/tools")) return "tools";
    if (path.startsWith("/remates-aguascalientes")) return "remates";
    if (path.startsWith("/guestbook")) return "guestbook";
    if (path.startsWith("/portal")) return "portal";
    if (path.startsWith("/stocks")) return "stocks";
    if (path.startsWith("/book")) return "book";
    if (path.startsWith("/downloader")) return "downloader";
    if (path.startsWith("/blog/about")) return "about";
    if (path.startsWith("/blog")) return "blog";
    if (path.startsWith("/resume")) return "resume";
    if (path.startsWith("/landing")) return "demo";
    return "";
  };

  class SiteNav extends HTMLElement {
    connectedCallback() {
      if (this._rendered) return;
      this._rendered = true;

      const activeKey = (this.getAttribute("active") || inferActiveKey()).toLowerCase();
      const baseAttr = this.getAttribute("base");
      const prefix = baseAttr === "." ? "./" : "/";
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
      const isSatelliteLocal =
        isLocal && Boolean(activeKey) && !MAIN_REPO_KEYS.has(activeKey);

      const brandHref = isSatelliteLocal
        ? `${PROD_ORIGIN}/`
        : baseAttr === "."
        ? "#"
        : "/";

      const resolveHref = (item) => {
        if (!isLocal) return `${prefix}${item.path}`;
        if (isSatelliteLocal) {
          return item.key === activeKey ? "./" : `${PROD_ORIGIN}/${item.path}`;
        }
        return MAIN_REPO_KEYS.has(item.key)
          ? `${prefix}${item.path}`
          : `${PROD_ORIGIN}/${item.path}`;
      };

      const groupsHtml = NAV_CATEGORIES.map((cat) => {
        const hasActive = cat.items.some((item) => item.key === activeKey);
        const itemsHtml = cat.items
          .map((item) => {
            const isActive = item.key === activeKey;
            return `
              <li>
                <a
                  class="nav-dropdown-link${isActive ? " is-active" : ""}"
                  href="${resolveHref(item)}"${isActive ? ' aria-current="page"' : ""}
                >
                  <span class="nav-dropdown-title">${item.title}</span>
                  <span class="nav-dropdown-desc">${item.desc}</span>
                </a>
              </li>
            `;
          })
          .join("");

        return `
          <li class="nav-group">
            <button
              class="nav-link nav-dropdown-trigger${hasActive ? " is-active" : ""}"
              type="button"
              aria-expanded="false"
              aria-controls="nav-dropdown-${cat.id}"
            >
              <span>${cat.label}</span>
              ${CHEVRON_SVG}
            </button>
            <ul class="nav-dropdown" id="nav-dropdown-${cat.id}">
              ${itemsHtml}
            </ul>
          </li>
        `;
      }).join("");

      this.innerHTML = `
        <nav class="site-nav" id="navbar" aria-label="Main navigation">
          <div class="nav-inner">
            <a class="nav-brand" href="${brandHref}">
              ${LOGO_SVG}
              <span>guidotorresmx</span>
            </a>

            <button
              class="nav-toggle"
              id="nav-toggle"
              type="button"
              aria-expanded="false"
              aria-controls="nav-menu"
              aria-label="Toggle navigation menu"
            >
              <span class="nav-toggle-bar"></span>
              <span class="nav-toggle-bar"></span>
              <span class="nav-toggle-bar"></span>
            </button>

            <ul class="nav-links" id="nav-menu">
              ${groupsHtml}
              <li class="nav-group nav-auth-item" id="nav-auth-item">
                <button type="button" class="nav-auth-btn" id="nav-auth-signin">
                  Sign in
                </button>
                <button
                  class="nav-link nav-dropdown-trigger"
                  id="nav-auth-trigger"
                  type="button"
                  aria-expanded="false"
                  aria-controls="nav-dropdown-auth"
                  hidden
                >
                  <span class="nav-auth-dot" aria-hidden="true"></span>
                  <span class="nav-auth-email" id="nav-auth-label">Account</span>
                  ${CHEVRON_SVG}
                </button>
                <ul class="nav-dropdown" id="nav-dropdown-auth">
                  <li>
                    <a class="nav-dropdown-link" href="${isLocal && isSatelliteLocal ? `${PROD_ORIGIN}/stocks/` : `${prefix}stocks/`}">
                      <span class="nav-dropdown-title">Quant Lab</span>
                      <span class="nav-dropdown-desc">Stocks, GEX, Net Flow &amp; Valuation</span>
                    </a>
                  </li>
                  <li>
                    <a class="nav-dropdown-link" href="${isLocal && isSatelliteLocal ? `${PROD_ORIGIN}/portal/` : `${prefix}portal/`}">
                      <span class="nav-dropdown-title">Private Portal</span>
                      <span class="nav-dropdown-desc">Private notes &amp; astrea metrics</span>
                    </a>
                  </li>
                  <li>
                    <button type="button" class="nav-dropdown-link nav-auth-signout" id="nav-auth-signout">
                      <span class="nav-dropdown-title">Sign out</span>
                      <span class="nav-dropdown-desc">End session across guidotorres.mx</span>
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </nav>
      `;

      this._bindEvents();
      this._initAuth();
    }

    _bindEvents() {
      const navbar = this.querySelector(".site-nav");
      const navToggle = this.querySelector(".nav-toggle");
      const navMenu = this.querySelector(".nav-links");
      const navGroups = Array.from(this.querySelectorAll(".nav-group"));
      const mobileMedia = window.matchMedia("(max-width: 768px)");
      const hoverMedia = window.matchMedia("(hover: hover) and (pointer: fine)");
      const closeTimers = new WeakMap();
      const hoverOpenedAt = new WeakMap();

      const onScroll = () => {
        const y = window.scrollY || window.pageYOffset;
        if (navbar) navbar.classList.toggle("is-scrolled", y > 24);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();

      const clearCloseTimer = (group) => {
        const timer = closeTimers.get(group);
        if (timer) {
          window.clearTimeout(timer);
          closeTimers.delete(group);
        }
      };

      const setGroupOpen = (group, open) => {
        clearCloseTimer(group);
        group.classList.toggle("is-open", open);
        const trigger = group.querySelector(".nav-dropdown-trigger");
        if (trigger) trigger.setAttribute("aria-expanded", String(open));
      };

      const closeAllGroups = (exceptGroup = null) => {
        navGroups.forEach((group) => {
          if (group !== exceptGroup) setGroupOpen(group, false);
        });
      };

      const closeMobileMenu = () => {
        if (navToggle && navMenu) {
          navToggle.setAttribute("aria-expanded", "false");
          navMenu.classList.remove("is-open");
        }
      };

      navGroups.forEach((group) => {
        const trigger = group.querySelector(".nav-dropdown-trigger");
        if (!trigger) return;

        trigger.addEventListener("click", (event) => {
          event.stopPropagation();
          const isOpen = group.classList.contains("is-open");
          const openedViaHover = hoverOpenedAt.get(group) || 0;
          if (isOpen && !mobileMedia.matches && Date.now() - openedViaHover < 350) {
            return;
          }
          if (!isOpen) closeAllGroups(group);
          setGroupOpen(group, !isOpen);
        });

        group.addEventListener("pointerenter", (event) => {
          if (
            event.pointerType !== "mouse" ||
            mobileMedia.matches ||
            !hoverMedia.matches
          ) {
            return;
          }
          const wasOpen = group.classList.contains("is-open");
          closeAllGroups(group);
          setGroupOpen(group, true);
          if (!wasOpen) hoverOpenedAt.set(group, Date.now());
        });

        group.addEventListener("pointerleave", (event) => {
          if (
            event.pointerType !== "mouse" ||
            mobileMedia.matches ||
            !hoverMedia.matches
          ) {
            return;
          }
          clearCloseTimer(group);
          const timer = window.setTimeout(() => setGroupOpen(group, false), 130);
          closeTimers.set(group, timer);
        });
      });

      if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
          const nextExpanded = navToggle.getAttribute("aria-expanded") !== "true";
          navToggle.setAttribute("aria-expanded", String(nextExpanded));
          navMenu.classList.toggle("is-open", nextExpanded);
          closeAllGroups();
          if (nextExpanded) {
            const activeGroup = navGroups.find((g) => g.querySelector(".is-active"));
            if (activeGroup) setGroupOpen(activeGroup, true);
          }
        });

        navMenu.querySelectorAll("a").forEach((link) => {
          link.addEventListener("click", () => {
            closeMobileMenu();
            closeAllGroups();
          });
        });
      }

      document.addEventListener("click", (event) => {
        if (navbar && !navbar.contains(event.target)) {
          closeAllGroups();
          closeMobileMenu();
        }
      });

      const closeOverlay = () => {
        const openGroup = navGroups.find((g) => g.classList.contains("is-open"));
        const hadOpen =
          Boolean(openGroup) || (navMenu && navMenu.classList.contains("is-open"));
        const returnFocus =
          openGroup && openGroup.contains(document.activeElement)
            ? openGroup.querySelector(".nav-dropdown-trigger")
            : null;
        closeAllGroups();
        closeMobileMenu();
        if (returnFocus) returnFocus.focus();
        return hadOpen;
      };

      window.__closeNavOverlay = closeOverlay;

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          closeOverlay();
        }
      });
    }

    async _initAuth() {
      const SUPABASE_ANON_KEY =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk2MjMwMDk0LCJleHAiOjIxMTE1OTAwOTR9.3foyGCEt1XQpobPZf9H7b2nxK2odqsNizkx8bLVjU8g";
      const SB_KEY = "guidotorres_supabase_url";
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname.startsWith("192.168.");
      const DEFAULT_SB = isLocal
        ? "http://192.168.1.217:8000"
        : "https://api.guidotorres.mx";

      const getSbUrl = () => {
        const stored = localStorage.getItem(SB_KEY);
        if (stored === "https://supabase.guidotorres.mx") {
          localStorage.removeItem(SB_KEY);
          return DEFAULT_SB;
        }
        return (stored || DEFAULT_SB).replace(/\/+$/, "");
      };

      const signInBtn = this.querySelector("#nav-auth-signin");
      const authTrigger = this.querySelector("#nav-auth-trigger");
      const authLabel = this.querySelector("#nav-auth-label");
      const signOutBtn = this.querySelector("#nav-auth-signout");
      if (!signInBtn || !authTrigger || !signOutBtn) return;

      const updateNavAuthUI = (session) => {
        const user = session && session.user;
        signInBtn.hidden = Boolean(user);
        authTrigger.hidden = !user;
        if (user) {
          const email = user.email || "Account";
          authLabel.textContent = email.split("@")[0];
          authTrigger.title = email;
        }
      };

      const loadSupabaseSdk = () => {
        if (window.supabase && window.supabase.createClient) {
          return Promise.resolve(window.supabase);
        }
        if (window.__gtSupabaseLoadPromise) {
          return window.__gtSupabaseLoadPromise;
        }
        window.__gtSupabaseLoadPromise = new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
          s.async = true;
          s.onload = () => resolve(window.supabase);
          s.onerror = () => reject(new Error("Failed to load Supabase SDK"));
          document.head.appendChild(s);
        });
        return window.__gtSupabaseLoadPromise;
      };

      const getClient = async () => {
        if (window.__gtSupabaseClient) return window.__gtSupabaseClient;
        const sb = await loadSupabaseSdk();
        if (!sb || !sb.createClient) return null;
        window.__gtSupabaseClient = sb.createClient(getSbUrl(), SUPABASE_ANON_KEY);
        window.__gtSupabaseClient.auth.onAuthStateChange((_event, session) => {
          updateNavAuthUI(session);
          window.dispatchEvent(new CustomEvent("gt:auth-changed", { detail: { session } }));
        });
        return window.__gtSupabaseClient;
      };

      window.addEventListener("gt:auth-changed", (e) => {
        if (e.detail && "session" in e.detail) {
          updateNavAuthUI(e.detail.session);
        }
      });

      signInBtn.addEventListener("click", async () => {
        signInBtn.disabled = true;
        try {
          const client = await getClient();
          if (!client) return;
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

      signOutBtn.addEventListener("click", async () => {
        try {
          const client = await getClient();
          if (client) await client.auth.signOut();
        } finally {
          updateNavAuthUI(null);
          window.dispatchEvent(new CustomEvent("gt:auth-changed", { detail: { session: null } }));
        }
      });

      try {
        const client = await getClient();
        if (client) {
          const { data } = await client.auth.getSession();
          updateNavAuthUI(data.session);
        }
      } catch {
        // Keep Sign in button visible if offline
      }
    }
  }

  if (!customElements.get("site-nav")) {
    customElements.define("site-nav", SiteNav);
  }
})();
