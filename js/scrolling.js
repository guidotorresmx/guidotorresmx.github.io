document.addEventListener("DOMContentLoaded", () => {
  const scrollBtn = document.getElementById("scroll");
  const exploreTarget =
    document.getElementById("explore") || document.getElementById("footer");
  const heroDock = document.getElementById("hero-dock");
  const heroDockClose = document.getElementById("hero-dock-close");
  const heroDockReopen = document.getElementById("hero-dock-reopen");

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
