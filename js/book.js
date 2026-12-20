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

  const storedSb = localStorage.getItem(SB_KEY);
  if (storedSb === "https://supabase.guidotorres.mx") {
    localStorage.removeItem(SB_KEY);
  }
  const sbUrl = (
    (storedSb && storedSb !== "https://supabase.guidotorres.mx" ? storedSb : DEFAULT_SB)
  ).replace(/\/+$/, "");
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles";

  const statusDot = document.getElementById("bk-status-dot");
  const statusText = document.getElementById("bk-status-text");
  const authGate = document.getElementById("bk-auth-gate");
  const appEl = document.getElementById("bk-app");
  const tzLabel = document.getElementById("bk-tz-label");
  const dateInput = document.getElementById("bk-date");
  const slotsEl = document.getElementById("bk-slots");
  const formEl = document.getElementById("bk-form");
  const titleInput = document.getElementById("bk-title");
  const notesInput = document.getElementById("bk-notes");
  const submitBtn = document.getElementById("bk-submit");
  const msgEl = document.getElementById("bk-msg");
  const listEl = document.getElementById("bk-list");

  let selectedStartIso = null;
  let currentSession = null;

  function setStatus(ok, text) {
    if (statusDot) statusDot.classList.toggle("is-online", ok);
    if (statusText) statusText.textContent = text;
  }

  function todayIsoLocal() {
    const d = new Date();
    const off = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - off).toISOString().slice(0, 10);
  }

  async function apiFetch(path, options = {}) {
    const headers = Object.assign(
      {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      options.headers || {}
    );
    if (currentSession?.access_token) {
      headers.Authorization = `Bearer ${currentSession.access_token}`;
    }
    const resp = await fetch(`${sbUrl}/cal/v1${path}`, {
      ...options,
      headers,
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data.detail || `Request failed (${resp.status})`);
    }
    return data;
  }

  async function downloadIcs(bookingId) {
    const resp = await fetch(`${sbUrl}/cal/v1/bookings/${bookingId}/invite.ics`, {
      headers: { apikey: SUPABASE_ANON_KEY },
    });
    if (!resp.ok) return;
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `booking-${bookingId}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function loadAvailability() {
    selectedStartIso = null;
    submitBtn.disabled = true;
    slotsEl.innerHTML = "<span style='opacity:0.7'>Loading slots...</span>";
    try {
      const data = await apiFetch(
        `/availability?date_str=${encodeURIComponent(dateInput.value)}&tz=${encodeURIComponent(tz)}`
      );
      if (!data.slots || data.slots.length === 0) {
        slotsEl.innerHTML = "<span style='opacity:0.7'>No available slots on this date.</span>";
        return;
      }
      slotsEl.innerHTML = "";
      data.slots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "book-slot-btn";
        btn.textContent = slot.label;
        btn.addEventListener("click", () => {
          slotsEl.querySelectorAll(".book-slot-btn").forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          selectedStartIso = slot.start_iso;
          submitBtn.disabled = false;
        });
        slotsEl.appendChild(btn);
      });
    } catch (err) {
      slotsEl.innerHTML = `<span style="color:#f58a78">${err.message}</span>`;
    }
  }

  async function loadMyBookings() {
    try {
      const data = await apiFetch("/my-bookings");
      if (!data.bookings || data.bookings.length === 0) {
        listEl.innerHTML = "<p style='opacity:0.7'>No upcoming bookings.</p>";
        return;
      }
      listEl.innerHTML = "";
      data.bookings.forEach((b) => {
        const dt = new Date(b.start_iso).toLocaleString([], {
          dateStyle: "medium",
          timeStyle: "short",
        });
        const card = document.createElement("div");
        card.className = "book-item";
        card.innerHTML = `<strong>${b.title}</strong><div style="opacity:0.8;font-size:0.85rem;margin-top:0.2rem">${dt}</div>`;
        const dl = document.createElement("button");
        dl.type = "button";
        dl.className = "gb-mini-btn";
        dl.style.marginTop = "0.5rem";
        dl.textContent = "Download .ics";
        dl.addEventListener("click", () => downloadIcs(b.id));
        card.appendChild(dl);
        listEl.appendChild(card);
      });
    } catch (err) {
      listEl.innerHTML = `<span style="color:#f58a78">${err.message}</span>`;
    }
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
    tzLabel.textContent = `Timezone: ${tz}`;
    dateInput.min = todayIsoLocal();
    dateInput.value = todayIsoLocal();
    dateInput.addEventListener("change", loadAvailability);

    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!selectedStartIso) return;
      submitBtn.disabled = true;
      msgEl.textContent = "Confirming appointment...";
      try {
        const res = await apiFetch("/book", {
          method: "POST",
          body: JSON.stringify({
            start_iso: selectedStartIso,
            title: titleInput.value.trim(),
            notes: notesInput.value.trim(),
          }),
        });
        msgEl.textContent = res.invite_emailed
          ? "Confirmed! Calendar invite (.ics) emailed."
          : "Confirmed! Download your .ics invite below.";
        notesInput.value = "";
        await Promise.all([loadAvailability(), loadMyBookings()]);
      } catch (err) {
        msgEl.textContent = err.message;
      } finally {
        submitBtn.disabled = !selectedStartIso;
      }
    });

    await Promise.all([loadAvailability(), loadMyBookings()]);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
