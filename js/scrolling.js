document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.getElementById("navbar");
  const scrollBtn = document.getElementById("scroll");
  const exploreTarget =
    document.getElementById("explore") || document.getElementById("footer");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const heroDock = document.getElementById("hero-dock");
  const heroDockClose = document.getElementById("hero-dock-close");
  const heroDockReopen = document.getElementById("hero-dock-reopen");

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (navbar) {
      navbar.classList.toggle("is-scrolled", y > 24);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (scrollBtn && exploreTarget) {
    scrollBtn.addEventListener("click", () => {
      exploreTarget.scrollIntoView({ behavior: "smooth" });
    });
  }

  if (heroDock && heroDockClose && heroDockReopen) {
    heroDockClose.addEventListener("click", () => {
      heroDock.classList.add("is-closed");
      heroDockReopen.hidden = false;
    });

    heroDockReopen.addEventListener("click", () => {
      heroDock.classList.remove("is-closed");
      heroDockReopen.hidden = true;
    });
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("is-open", !expanded);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      }
    });
  }

  // Reveal cards smoothly on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
});
