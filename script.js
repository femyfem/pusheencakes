(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const random = (min, max) => Math.random() * (max - min) + min;
  const plural = (n, forms) => {
    const n10 = n % 10;
    const n100 = n % 100;

    if (n10 === 1 && n100 !== 11) {
      return forms[0];
    }

    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) {
      return forms[1];
    }

    return forms[2];
  };

  /* ------------------------------------------------------------------------
     Снег и звёзды
     ------------------------------------------------------------------------ */

  const snowLayer = document.querySelector("[data-snow]");

  if (snowLayer && !reduceMotion) {
    const width = window.innerWidth;
    const count = width < 620 ? 16 : width < 1100 ? 24 : 32;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      const ornate = i % 7 === 0;
      const size = ornate ? random(11, 18) : random(3, 7);

      flake.className = ornate ? "snowflake is-flake" : "snowflake";
      flake.style.setProperty("--x", `${random(1, 99).toFixed(2)}%`);
      flake.style.setProperty("--s", `${size.toFixed(1)}px`);
      flake.style.setProperty("--o", random(0.38, 0.88).toFixed(2));
      flake.style.setProperty("--dur", `${random(13, 26).toFixed(1)}s`);
      flake.style.setProperty("--delay", `${random(-24, -1).toFixed(1)}s`);
      flake.style.setProperty("--drift", `${random(-46, 46).toFixed(0)}px`);
      flake.style.setProperty("--spin", `${random(160, 620).toFixed(0)}deg`);

      fragment.appendChild(flake);
    }

    snowLayer.appendChild(fragment);
  }

  const starLayer = document.querySelector("[data-stars]");

  if (starLayer && !reduceMotion) {
    const fragment = document.createDocumentFragment();
    const count = window.innerWidth < 620 ? 10 : 17;

    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      const spark = i % 6 === 0;

      star.className = `star${i % 5 === 0 ? " is-pink" : ""}${spark ? " is-spark" : ""}`;
      star.style.setProperty("--x", `${random(3, 96).toFixed(1)}%`);
      star.style.setProperty("--y", `${random(8, 92).toFixed(1)}%`);
      star.style.setProperty("--s", `${(spark ? random(9, 13) : random(2, 4.2)).toFixed(1)}px`);
      star.style.setProperty("--dur", `${random(3.6, 8.5).toFixed(1)}s`);
      star.style.setProperty("--delay", `${random(-7, -0.2).toFixed(1)}s`);

      fragment.appendChild(star);
    }

    starLayer.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     Шапка, прогресс прокрутки и подсветка навигации
     ------------------------------------------------------------------------ */

  const header = document.querySelector("[data-header]");
  const progressBar = document.querySelector("[data-scroll-progress]");
  let ticking = false;

  const updateChrome = () => {
    const scrollY = window.scrollY;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 10);
    }

    if (progressBar) {
      progressBar.style.transform = `scaleX(${scrollable > 0 ? Math.min(scrollY / scrollable, 1) : 0})`;
    }

    ticking = false;
  };

  const requestChromeUpdate = () => {
    if (!ticking) {
      window.requestAnimationFrame(updateChrome);
      ticking = true;
    }
  };

  window.addEventListener("scroll", requestChromeUpdate, { passive: true });
  window.addEventListener("resize", requestChromeUpdate, { passive: true });
  updateChrome();

  const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const navSections = navLinks
    .map((link) => ({
      link,
      section: document.querySelector(link.getAttribute("href")),
    }))
    .filter((item) => item.section);

  if ("IntersectionObserver" in window && navSections.length > 0) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          navSections.forEach(({ link, section }) => {
            link.classList.toggle("is-active", section === entry.target);
          });
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );

    navSections.forEach(({ section }) => spy.observe(section));
  }

  /* ------------------------------------------------------------------------
     Отсчёт до Нового года
     ------------------------------------------------------------------------ */

  const countdown = document.querySelector("[data-countdown]");

  if (countdown) {
    const daysEl = countdown.querySelector("[data-days]");
    const hoursEl = countdown.querySelector("[data-hours]");
    const minutesEl = countdown.querySelector("[data-minutes]");
    const secondsEl = countdown.querySelector("[data-seconds]");
    const pad = (value) => String(value).padStart(2, "0");

    const updateCountdown = () => {
      const now = new Date();
      const target = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
      const diff = Math.max(target.getTime() - now.getTime(), 0);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      if (daysEl) daysEl.textContent = String(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minutesEl) minutesEl.textContent = pad(minutes);
      if (secondsEl) secondsEl.textContent = pad(seconds);
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  /* ------------------------------------------------------------------------
     Мягкое появление при прокрутке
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
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    reveals.forEach((element) => observer.observe(element));
  }

  /* ------------------------------------------------------------------------
     Фотографии: показываем кадр, когда он загрузился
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
      image.addEventListener(
        "error",
        () => frame.classList.remove("has-image"),
        { once: true }
      );
    }
  });

  /* ------------------------------------------------------------------------
     Открытым держим только один рецепт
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

  /* ------------------------------------------------------------------------
     Фильтр рецептов
     ------------------------------------------------------------------------ */

  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const recipeCards = Array.from(document.querySelectorAll("[data-recipe-card]"));
  const chatCard = document.querySelector("[data-chat-card]");
  const filterStatus = document.querySelector("[data-filter-status]");
  const filterCount = document.querySelector(".filter-count");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let visibleCount = 0;

      filterButtons.forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      recipeCards.forEach((card) => {
        const visible = filter === "all" || card.dataset.category === filter;
        card.hidden = !visible;

        if (visible) {
          visibleCount += 1;
          card.classList.add("is-visible");
        }
      });

      if (chatCard) {
        chatCard.hidden = filter !== "all";
      }

      if (filterCount) {
        filterCount.textContent = `${visibleCount} ${plural(visibleCount, ["блюдо", "блюда", "блюд"])}`;
      }

      if (filterStatus) {
        filterStatus.textContent = `Показано ${visibleCount} ${plural(visibleCount, ["рецепт", "рецепта", "рецептов"])}`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Избранное
     ------------------------------------------------------------------------ */

  const storageKey = "pusheen-new-year-favorites";
  let savedRecipes = new Set();

  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    savedRecipes = new Set(Array.isArray(stored) ? stored : []);
  } catch (error) {
    savedRecipes = new Set();
  }

  document.querySelectorAll("[data-save]").forEach((button) => {
    const id = button.dataset.save;
    const defaultLabel = button.getAttribute("aria-label") || "Сохранить рецепт";

    const paint = (saved) => {
      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", String(saved));
      button.setAttribute(
        "aria-label",
        saved
          ? defaultLabel.replace("Сохранить рецепт", "Убрать из избранного")
          : defaultLabel
      );
    };

    paint(savedRecipes.has(id));

    button.addEventListener("click", () => {
      if (savedRecipes.has(id)) {
        savedRecipes.delete(id);
      } else {
        savedRecipes.add(id);
      }

      paint(savedRecipes.has(id));

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(Array.from(savedRecipes)));
      } catch (error) {
        /* localStorage может быть недоступен — избранное просто не сохранится. */
      }
    });
  });

  /* ------------------------------------------------------------------------
     Лёгкий наклон карточек на устройствах с мышью
     ------------------------------------------------------------------------ */

  if (!reduceMotion && finePointer) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      let frame = 0;

      card.addEventListener("pointermove", (event) => {
        if (frame) {
          return;
        }

        frame = window.requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;

          card.style.setProperty("--rx", `${((0.5 - y) * 3.2).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${((x - 0.5) * 3.2).toFixed(2)}deg`);
          frame = 0;
        });
      });

      card.addEventListener("pointerleave", () => {
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }

        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      });
    });
  }
})();
