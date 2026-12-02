(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const random = (min, max) => Math.random() * (max - min) + min;

  /* ------------------------------------------------------------------------
     Снег и звёзды
     ------------------------------------------------------------------------ */

  const snowLayer = document.querySelector("[data-snow]");

  if (snowLayer && !reduceMotion) {
    const width = window.innerWidth;
    const count = width < 620 ? 18 : width < 1100 ? 26 : 34;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      const ornate = i % 7 === 0;
      const size = ornate ? random(11, 19) : random(3, 7.5);

      flake.className = ornate ? "snowflake is-flake" : "snowflake";
      flake.style.setProperty("--x", `${random(1, 99).toFixed(2)}%`);
      flake.style.setProperty("--s", `${size.toFixed(1)}px`);
      flake.style.setProperty("--o", random(0.38, 0.88).toFixed(2));
      flake.style.setProperty("--dur", `${random(12, 25).toFixed(1)}s`);
      flake.style.setProperty("--delay", `${random(-24, -1).toFixed(1)}s`);
      flake.style.setProperty("--drift", `${random(-46, 46).toFixed(0)}px`);
      flake.style.setProperty("--spin", `${random(160, 620).toFixed(0)}deg`);

      fragment.appendChild(flake);
    }

    snowLayer.appendChild(fragment);
  }

  const starLayer = document.querySelector("[data-stars]");

  if (starLayer) {
    const fragment = document.createDocumentFragment();
    const count = window.innerWidth < 620 ? 11 : 18;

    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      const spark = i % 6 === 0;

      star.className = `star${i % 5 === 0 ? " is-pink" : ""}${spark ? " is-spark" : ""}`;
      star.style.setProperty("--x", `${random(3, 96).toFixed(1)}%`);
      star.style.setProperty("--y", `${random(8, 92).toFixed(1)}%`);
      star.style.setProperty("--s", `${(spark ? random(9, 14) : random(2, 4.5)).toFixed(1)}px`);
      star.style.setProperty("--dur", `${random(3.6, 8.5).toFixed(1)}s`);
      star.style.setProperty("--delay", `${random(-7, -0.2).toFixed(1)}s`);

      fragment.appendChild(star);
    }

    starLayer.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     Тень шапки при прокрутке
     ------------------------------------------------------------------------ */

  const header = document.querySelector("[data-header]");
  let ticking = false;

  const updateHeader = () => {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    }
    ticking = false;
  };

  if (header) {
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateHeader();
  }

  /* ------------------------------------------------------------------------
     Мягкое появление первого экрана
     ------------------------------------------------------------------------ */

  const reveals = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    reveals.forEach((element) => observer.observe(element));
  }

  /* ------------------------------------------------------------------------
     Фото: если файла ещё нет — остаётся аккуратный плейсхолдер
     ------------------------------------------------------------------------ */

  document.querySelectorAll("[data-photo]").forEach((image) => {
    const frame = image.closest("[data-photo-frame]");

    if (!frame) {
      return;
    }

    const showPhoto = () => {
      frame.classList.add("has-image");
    };

    if (image.complete && image.naturalWidth > 0) {
      showPhoto();
    } else {
      image.addEventListener("load", showPhoto, { once: true });
      image.addEventListener("error", () => frame.classList.remove("has-image"), { once: true });
    }
  });

  /* ------------------------------------------------------------------------
     Открытым держим только один рецепт — страница остаётся собранной
     ------------------------------------------------------------------------ */

  const recipes = document.querySelectorAll(".recipe-more");

  recipes.forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) {
        return;
      }

      recipes.forEach((other) => {
        if (other !== details) {
          other.open = false;
        }
      });
    });
  });
})();
