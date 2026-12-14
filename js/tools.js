(function () {
  const UTILS = [
    {
      id: "netmask",
      title: "Netmask & CIDR Calculator",
      tag: "Networking",
      description:
        "IPv4 subnetting, wildcard mask, host range, and interactive 32-bit binary grid.",
      src: "https://www.guidotorres.mx/utils/netmask/?embed=1&v=2",
      standalone: "https://www.guidotorres.mx/utils/netmask/",
    },
    {
      id: "base-converter",
      title: "Base Converter (BIN · OCT · DEC · HEX)",
      tag: "Systems",
      description:
        "Interactive binary, octal, decimal, and hex converter with clickable bit grid, two's complement, and bitwise ops.",
      src: "https://www.guidotorres.mx/utils/base-converter/?embed=1&v=2",
      standalone: "https://www.guidotorres.mx/utils/base-converter/",
    },
  ];

  const listEl = document.getElementById("tools-list");
  const countEl = document.getElementById("tools-count");
  const titleEl = document.getElementById("tools-active-title");
  const descEl = document.getElementById("tools-active-desc");
  const standaloneEl = document.getElementById("tools-standalone-link");
  const frameEl = document.getElementById("util-frame");

  if (!listEl || !frameEl) return;

  countEl.textContent = String(UTILS.length);

  let lastAppliedHeight = 0;

  const selectUtil = (utilId) => {
    const util = UTILS.find((u) => u.id === utilId) || UTILS[0];
    if (!util) return;

    titleEl.textContent = util.title;
    descEl.textContent = util.description;
    standaloneEl.href = util.standalone;
    frameEl.title = util.title;
    lastAppliedHeight = 0;
    frameEl.style.height = "";
    frameEl.src = util.src;

    if (window.location.hash !== `#${util.id}`) {
      history.replaceState(null, "", `#${util.id}`);
    }

    listEl.querySelectorAll(".tools-item").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.id === util.id);
    });
  };

  UTILS.forEach((util) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tools-item";
    btn.dataset.id = util.id;
    btn.innerHTML = `
      <span class="tools-item-top">
        <strong>${util.title}</strong>
        <span class="gb-tag">${util.tag}</span>
      </span>
      <span class="tools-item-desc">${util.description}</span>
    `;
    btn.addEventListener("click", () => selectUtil(util.id));
    listEl.appendChild(btn);
  });

  window.addEventListener("message", (event) => {
    if (
      event.data &&
      event.data.type === "util-resize" &&
      typeof event.data.height === "number"
    ) {
      const reported = Math.ceil(event.data.height);
      if (
        reported <= 0 ||
        Math.abs(reported - lastAppliedHeight) <= 4 ||
        Math.abs(reported - frameEl.clientHeight) <= 4
      ) {
        return;
      }
      const nextHeight = Math.max(520, Math.min(reported + 16, 4000));
      lastAppliedHeight = nextHeight;
      frameEl.style.height = `${nextHeight}px`;
    }
  });

  const initialId = window.location.hash.replace(/^#/, "");
  selectUtil(initialId);
})();
