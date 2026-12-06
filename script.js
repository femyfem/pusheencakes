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
  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (character) => {
      const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return map[character];
    });

  /* ------------------------------------------------------------------------
     Снег
     ------------------------------------------------------------------------ */

  const snowLayer = document.querySelector("[data-snow]");

  if (snowLayer && !reduceMotion) {
    const width = window.innerWidth;
    const count = width < 620 ? 15 : width < 1100 ? 22 : 30;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      const ornate = i % 6 === 0;

      flake.className = ornate ? "snowflake is-glyph" : "snowflake";
      flake.style.setProperty("--x", `${random(1, 99).toFixed(2)}%`);
      flake.style.setProperty("--s", `${(ornate ? random(9, 15) : random(3, 7)).toFixed(1)}px`);
      flake.style.setProperty("--o", random(0.35, 0.85).toFixed(2));
      flake.style.setProperty("--dur", `${random(16, 30).toFixed(1)}s`);
      flake.style.setProperty("--delay", `${random(-30, -1).toFixed(1)}s`);
      const drift = random(-70, 70);
      const spin = random(120, 520);

      flake.style.setProperty("--drift", `${drift.toFixed(0)}px`);
      flake.style.setProperty("--drift-end", `${(drift * -0.4).toFixed(0)}px`);
      flake.style.setProperty("--spin", `${spin.toFixed(0)}deg`);
      flake.style.setProperty("--spin-mid", `${(spin / 2).toFixed(0)}deg`);

      if (ornate) {
        flake.textContent = "❄";
      }

      fragment.appendChild(flake);
    }

    snowLayer.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     Шапка и прогресс прокрутки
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
     Мягкое появление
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
     Книга рецептов
     ------------------------------------------------------------------------ */

  const bookEl = document.querySelector("[data-book]");
  const coverEl = document.querySelector("[data-book-cover]");
  const pagesEl = document.querySelector("[data-book-pages]");
  const tabsEl = document.querySelector("[data-book-tabs]");
  const listEl = document.querySelector("[data-book-list]");
  const detailEl = document.querySelector("[data-book-detail]");
  const statusEl = document.querySelector("[data-book-status]");
  const openBtn = document.querySelector("[data-book-open]");
  const closeBtn = document.querySelector("[data-book-close]");
  const totalEl = document.querySelector("[data-book-total]");

  const categories = Array.isArray(window.PUSHEEN_CATEGORIES) ? window.PUSHEEN_CATEGORIES : [];
  const recipes = Array.isArray(window.PUSHEEN_RECIPES) ? window.PUSHEEN_RECIPES : [];

  if (
    bookEl &&
    coverEl &&
    pagesEl &&
    tabsEl &&
    listEl &&
    detailEl &&
    recipes.length > 0
  ) {
    const storageKey = "pusheen-book-favorites";
    const state = {
      category: "all",
      favoritesOnly: false,
      activeId: recipes[0].id,
    };
    let saved = new Set();

    try {
      const stored = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(stored)) {
        saved = new Set(stored.filter((id) => recipes.some((recipe) => recipe.id === id)));
      }
    } catch (error) {
      saved = new Set();
    }

    const persistSaved = () => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(Array.from(saved)));
      } catch (error) {
        /* localStorage может быть недоступен — избранное просто не сохранится. */
      }
    };

    const visibleRecipes = () =>
      recipes.filter((recipe) => {
        const inCategory = state.category === "all" || recipe.category === state.category;
        const inFavorites = !state.favoritesOnly || saved.has(recipe.id);

        return inCategory && inFavorites;
      });

    const categoryName = (id) => {
      const category = categories.find((item) => item.id === id);

      return category ? category.name : "Рецепт";
    };

    const isMobileLayout = () => window.matchMedia("(max-width: 960px)").matches;

    /* ---------- Обложка ---------- */

    let isOpen = false;

    const syncCoverState = () => {
      if (openBtn) {
        openBtn.setAttribute("aria-expanded", String(isOpen));
      }
    };

    const openBook = ({ focus = true } = {}) => {
      if (isOpen) {
        return;
      }

      isOpen = true;
      bookEl.classList.remove("is-closing");
      coverEl.style.removeProperty("transform");
      pagesEl.hidden = false;
      pagesEl.inert = false;
      pagesEl.removeAttribute("inert");
      coverEl.setAttribute("aria-hidden", "true");
      coverEl.inert = true;
      bookEl.classList.add("is-open");
      syncCoverState();

      window.setTimeout(() => {
        if (isOpen) {
          coverEl.hidden = true;
        }
      }, reduceMotion ? 30 : 900);

      if (focus) {
        window.setTimeout(() => {
          const active = listEl.querySelector(".book-item.is-active") || listEl.querySelector(".book-item");
          if (active) {
            active.focus({ preventScroll: true });
          }
        }, reduceMotion ? 20 : 700);
      }
    };

    const closeBook = ({ focus = true } = {}) => {
      if (!isOpen) {
        return;
      }

      isOpen = false;
      bookEl.classList.remove("is-open");
      bookEl.classList.add("is-closing");
      coverEl.style.removeProperty("transform");
      coverEl.hidden = false;
      coverEl.inert = false;
      coverEl.removeAttribute("aria-hidden");
      pagesEl.inert = true;
      pagesEl.setAttribute("inert", "");
      syncCoverState();

      window.setTimeout(() => {
        if (!isOpen) {
          pagesEl.hidden = true;
          bookEl.classList.remove("is-closing");
        }
      }, reduceMotion ? 30 : 620);

      if (focus) {
        window.setTimeout(() => {
          if (openBtn) {
            openBtn.focus({ preventScroll: true });
          }
        }, reduceMotion ? 30 : 640);
      }

      try {
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#book`);
      } catch (error) {
        /* history может быть недоступен в file-контексте. */
      }
    };

    if (openBtn) {
      openBtn.addEventListener("click", () => openBook());
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => closeBook());
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen) {
        closeBook();
      }
    });

    /* ---------- Разделы и список ---------- */

    const chips = [];

    const syncChips = () => {
      chips.forEach((chip) => {
        const value = chip.dataset.chip;
        const active = value === "favorites"
          ? state.favoritesOnly
          : !state.favoritesOnly && value === state.category;

        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
    };

    const setFilter = (value) => {
      if (value === "favorites") {
        state.favoritesOnly = !state.favoritesOnly;
      } else {
        state.favoritesOnly = false;
        state.category = value;
      }

      syncChips();
      renderList(true);
    };

    const makeChip = (label, value, withHeart = false) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `book-chip${withHeart ? " book-chip--fav" : ""}`;
      chip.dataset.chip = value;
      chip.setAttribute("aria-pressed", "false");

      if (withHeart) {
        chip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>';
        chip.appendChild(document.createTextNode(label));
      } else {
        chip.textContent = label;
      }

      chip.addEventListener("click", () => setFilter(value));
      chips.push(chip);

      return chip;
    };

    tabsEl.appendChild(makeChip("Все", "all"));
    categories.forEach((category) => {
      tabsEl.appendChild(makeChip(category.short || category.name, category.id));
    });
    tabsEl.appendChild(makeChip("Избранное", "favorites", true));

    const updateTotal = () => {
      if (totalEl) {
        totalEl.textContent = `${recipes.length} ${plural(recipes.length, ["рецепт", "рецепта", "рецептов"])}`;
      }
    };

    const renderEmptyDetail = () => {
      detailEl.innerHTML = `
        <div class="recipe-sheet recipe-sheet--empty">
          <div>
            <span aria-hidden="true">✦</span>
            <p>${state.favoritesOnly ? "В избранном пока пусто. Откройте любой рецепт и нажмите на сердечко — он появится здесь." : "В этом разделе пока нет рецептов."}</p>
          </div>
        </div>`;
    };

    const renderDetail = (animate) => {
      const recipe = recipes.find((item) => item.id === state.activeId);

      if (!recipe) {
        renderEmptyDetail();
        return;
      }

      const items = visibleRecipes();
      const index = items.findIndex((item) => item.id === recipe.id);
      const savedNow = saved.has(recipe.id);
      const ingredients = recipe.ingredients
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
      const steps = recipe.steps
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");

      detailEl.innerHTML = `
        <article class="recipe-sheet">
          <div class="recipe-top">
            <div class="recipe-heading">
              <p class="recipe-meta">
                <span class="recipe-chip">${escapeHtml(categoryName(recipe.category))}</span>
                <span class="recipe-time">
                  <svg viewBox="0 0 20 20" aria-hidden="true"><use href="#i-clock"/></svg>
                  ${escapeHtml(recipe.time)}
                </span>
              </p>
              <h3 class="recipe-name" id="recipe-name">${escapeHtml(recipe.name)}</h3>
              <p class="recipe-desc">${escapeHtml(recipe.description)}</p>
            </div>
            <figure class="recipe-photo">
              <img src="images/recipe-pusheen.png" alt="Пушин на новогодней кухне" width="708" height="656" loading="lazy" decoding="async">
              <figcaption>готовит Пушин</figcaption>
            </figure>
          </div>
          <div class="recipe-cols">
            <section class="recipe-ingredients">
              <h4>Понадобится</h4>
              <ul>${ingredients}</ul>
            </section>
            <section class="recipe-steps">
              <h4>Как готовить</h4>
              <ol>${steps}</ol>
            </section>
          </div>
          ${recipe.tip ? `<p class="recipe-tip"><b>Совет Пушин</b>${escapeHtml(recipe.tip)}</p>` : ""}
          <div class="recipe-actions">
            <button class="save-recipe${savedNow ? " is-saved" : ""}" type="button" data-save-recipe aria-pressed="${savedNow}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>
              <span>${savedNow ? "В избранном" : "В избранное"}</span>
            </button>
            <div class="recipe-pager">
              <button class="pager-btn" type="button" data-prev aria-label="Предыдущий рецепт" ${index <= 0 ? "disabled" : ""}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><use href="#i-left"/></svg>
              </button>
              <span class="pager-count">${index >= 0 ? index + 1 : 0} / ${items.length}</span>
              <button class="pager-btn" type="button" data-next aria-label="Следующий рецепт" ${index < 0 || index >= items.length - 1 ? "disabled" : ""}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><use href="#i-right"/></svg>
              </button>
            </div>
          </div>
        </article>`;

      const saveButton = detailEl.querySelector("[data-save-recipe]");
      if (saveButton) {
        saveButton.addEventListener("click", () => toggleSaved(recipe.id));
      }

      const prevButton = detailEl.querySelector("[data-prev]");
      if (prevButton) {
        prevButton.addEventListener("click", () => movePage(-1));
      }

      const nextButton = detailEl.querySelector("[data-next]");
      if (nextButton) {
        nextButton.addEventListener("click", () => movePage(1));
      }

      if (animate && !reduceMotion) {
        detailEl.classList.remove("is-turning");
        void detailEl.offsetWidth;
        detailEl.classList.add("is-turning");
        window.setTimeout(() => detailEl.classList.remove("is-turning"), 520);
      }

      if (statusEl) {
        statusEl.textContent = `Открыт рецепт: ${recipe.name}. ${index >= 0 ? index + 1 : 0} из ${items.length}.`;
      }
    };

    const renderList = (animate) => {
      const items = visibleRecipes();

      listEl.innerHTML = "";

      if (items.length === 0) {
        const empty = document.createElement("li");
        empty.className = "book-empty";
        const text = document.createElement("p");
        text.textContent = state.favoritesOnly
          ? "В избранном пока пусто. Нажмите на сердечко в рецепте — и он появится здесь."
          : "В этом разделе пока нет рецептов.";

        empty.appendChild(text);

        if (state.favoritesOnly) {
          const reset = document.createElement("p");
          const resetButton = document.createElement("button");
          resetButton.type = "button";
          resetButton.textContent = "Показать все рецепты";
          resetButton.addEventListener("click", () => setFilter("all"));
          reset.appendChild(resetButton);
          empty.appendChild(reset);
        }

        listEl.appendChild(empty);
        state.activeId = "";
        renderEmptyDetail();
        updateTotal();
        return;
      }

      if (!items.some((recipe) => recipe.id === state.activeId)) {
        state.activeId = items[0].id;
      }

      const fragment = document.createDocumentFragment();

      items.forEach((recipe) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        const globalIndex = recipes.findIndex((entry) => entry.id === recipe.id) + 1;
        const active = recipe.id === state.activeId;

        button.type = "button";
        button.className = "book-item";
        button.dataset.recipeId = recipe.id;
        button.classList.toggle("is-active", active);
        button.classList.toggle("is-saved", saved.has(recipe.id));
        button.setAttribute("aria-current", active ? "true" : "false");
        button.title = recipe.name;

        const number = document.createElement("span");
        number.className = "book-item-num";
        number.setAttribute("aria-hidden", "true");
        number.textContent = String(globalIndex).padStart(2, "0");

        const name = document.createElement("span");
        name.className = "book-item-name";
        name.textContent = recipe.name;

        const heart = document.createElement("span");
        heart.className = "book-item-heart";
        heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>';

        const time = document.createElement("span");
        time.className = "book-item-time";
        time.textContent = recipe.time;

        button.append(number, name, heart, time);
        button.addEventListener("click", () => {
          selectRecipe(recipe.id, { animate: true, scroll: true });
        });

        item.appendChild(button);
        fragment.appendChild(item);
      });

      listEl.appendChild(fragment);
      updateTotal();
      renderDetail(animate);
    };

    const scrollActiveIntoView = () => {
      const active = listEl.querySelector(".book-item.is-active");

      if (!active) {
        return;
      }

      const listRect = listEl.getBoundingClientRect();
      const itemRect = active.getBoundingClientRect();

      if (itemRect.top < listRect.top) {
        listEl.scrollTop -= listRect.top - itemRect.top + 8;
      } else if (itemRect.bottom > listRect.bottom) {
        listEl.scrollTop += itemRect.bottom - listRect.bottom + 8;
      }
    };

    const selectRecipe = (id, { animate = true, scroll = false } = {}) => {
      if (!visibleRecipes().some((recipe) => recipe.id === id)) {
        return;
      }

      state.activeId = id;

      listEl.querySelectorAll(".book-item").forEach((button) => {
        const active = button.dataset.recipeId === id;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-current", active ? "true" : "false");
      });

      scrollActiveIntoView();
      renderDetail(animate);

      try {
        window.history.replaceState(null, "", `#recipe-${id}`);
      } catch (error) {
        /* history может быть недоступен в file-контексте. */
      }

      if (scroll && isMobileLayout()) {
        window.setTimeout(() => {
          detailEl.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start",
          });
        }, 70);
      }
    };

    const movePage = (direction) => {
      const items = visibleRecipes();
      const index = items.findIndex((item) => item.id === state.activeId);
      const next = items[index + direction];

      if (next) {
        selectRecipe(next.id, { animate: true });
      }
    };

    const toggleSaved = (id) => {
      if (saved.has(id)) {
        saved.delete(id);
      } else {
        saved.add(id);
      }

      persistSaved();

      const savedNow = saved.has(id);
      const saveButton = detailEl.querySelector("[data-save-recipe]");

      if (saveButton) {
        saveButton.classList.toggle("is-saved", savedNow);
        saveButton.setAttribute("aria-pressed", String(savedNow));
        const label = saveButton.querySelector("span");
        if (label) {
          label.textContent = savedNow ? "В избранном" : "В избранное";
        }
      }

      const listButton = listEl.querySelector(`[data-recipe-id="${id}"]`);
      if (listButton) {
        listButton.classList.toggle("is-saved", savedNow);
      }

      if (state.favoritesOnly && !savedNow) {
        renderList(true);
      }
    };

    if (statusEl) {
      statusEl.setAttribute("aria-live", "polite");
    }

    /* ---------- Первое открытие и адресная строка ---------- */

    let initialRecipe = null;

    try {
      const hash = window.decodeURIComponent(window.location.hash);
      if (hash.startsWith("#recipe-")) {
        const id = hash.slice("#recipe-".length);
        if (recipes.some((recipe) => recipe.id === id)) {
          initialRecipe = id;
        }
      }
    } catch (error) {
      initialRecipe = null;
    }

    if (initialRecipe) {
      state.activeId = initialRecipe;
    }

    syncChips();
    renderList(false);

    if (initialRecipe) {
      openBook({ focus: false });
      window.setTimeout(() => {
        bookEl.scrollIntoView({ behavior: "auto", block: "start" });
      }, 80);
    }

    /* ---------- Лёгкий наклон обложки на устройствах с мышью ---------- */

    if (!reduceMotion && finePointer) {
      coverEl.addEventListener("pointermove", (event) => {
        if (isOpen) {
          return;
        }

        const rect = coverEl.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        coverEl.style.transform = `rotateX(${((0.5 - y) * 2.4).toFixed(2)}deg) rotateY(${((x - 0.5) * 2.4).toFixed(2)}deg)`;
      });

      coverEl.addEventListener("pointerleave", () => {
        if (!isOpen) {
          coverEl.style.removeProperty("transform");
        }
      });
    }
  }
})();
