(() => {
  const tg = window.Telegram?.WebApp;
  const form = document.querySelector("#prompt-form");
  const input = document.querySelector("#prompt");
  const counter = document.querySelector("#counter");
  const status = document.querySelector("#status");
  const sendButton = document.querySelector("#send-button");
  const toast = document.querySelector("#toast");
  const searchInput = document.querySelector("#skill-search");
  const emptySearch = document.querySelector("#empty-search");
  let toastTimer;

  if (tg) {
    tg.ready();
    tg.expand();
    try {
      tg.setHeaderColor?.("#fff8f1");
      tg.setBackgroundColor?.("#fff8f1");
    } catch (_) {
      // Older Telegram clients may not support color controls.
    }
  }

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const goTo = (screenName) => {
    const target = document.querySelector(`[data-screen="${screenName}"]`);
    if (!target) return;
    document.querySelectorAll(".screen").forEach((screen) => screen.classList.toggle("active", screen === target));
    const navScreen = screenName === "chat" || screenName === "profile" ? "" : screenName;
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.screenLink === navScreen));
    const bottomNav = document.querySelector(".bottom-nav");
    if (bottomNav) bottomNav.hidden = !navScreen;
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (screenName === "chat") window.setTimeout(() => input?.focus({ preventScroll: true }), 180);
  };

  const searchSkills = () => {
    const query = searchInput?.value.trim().toLocaleLowerCase("ru-RU") || "";
    const groups = [...document.querySelectorAll(".skill-group")];
    let visibleCount = 0;
    groups.forEach((group) => {
      const visible = group.textContent.toLocaleLowerCase("ru-RU").includes(query);
      group.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    if (emptySearch) emptySearch.hidden = visibleCount > 0;
  };

  const updateCounter = () => {
    if (counter && input) counter.textContent = `${input.value.length} / 2000`;
  };

  document.querySelectorAll("[data-screen-link]").forEach((button) => {
    button.addEventListener("click", () => goTo(button.dataset.screenLink));
  });

  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!input) return;
      input.value = button.dataset.prompt || "";
      updateCounter();
      if (status) {
        status.classList.remove("error");
        status.textContent = tg
          ? "Уточни запрос или отправь его NOVA — ответ придёт в Telegram."
          : "Демо-режим: для отправки открой Mini App через Telegram.";
      }
      goTo("chat");
    });
  });

  searchInput?.addEventListener("input", searchSkills);

  document.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("selected", item === chip));
      document.querySelectorAll(".tool-card[data-category]").forEach((card) => {
        card.hidden = chip.dataset.filter !== "all" && card.dataset.category !== chip.dataset.filter;
      });
    });
  });

  document.querySelector("[data-scroll-tools]")?.addEventListener("click", () => {
    document.querySelector("#tool-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      switch (button.dataset.action) {
        case "start":
          goTo("chat");
          break;
        case "new-project":
          if (input) input.value = "Помоги начать новый проект. Сначала уточни его цель и предложи первые шаги.";
          updateCounter();
          goTo("chat");
          break;
        case "search":
          goTo("catalog");
          window.setTimeout(() => searchInput?.focus({ preventScroll: true }), 160);
          break;
        case "all-projects":
          showToast("Это примеры. История запросов доступна в чате с NOVA.");
          break;
        case "notifications":
          showToast("Пока новых уведомлений нет.");
          break;
        case "settings":
        case "profile-settings":
          showToast("Настройки профиля появятся в следующем обновлении.");
          break;
        case "theme":
          showToast("Сейчас используется светлая тема.");
          break;
        case "about":
          showToast("NOVA Mini App · идеи и планы в Telegram");
          break;
        case "services-info":
          showToast("Внешние сервисы пока не подключены.");
          break;
        default:
          break;
      }
    });
  });

  const telegramUser = tg?.initDataUnsafe?.user;
  if (telegramUser?.first_name) {
    const displayName = telegramUser.first_name.trim().split(/\s+/)[0];
    const greeting = document.querySelector("#greeting-name");
    const initial = displayName.slice(0, 1).toLocaleUpperCase("ru-RU");
    if (greeting) greeting.textContent = displayName;
    document.querySelectorAll("#avatar-initial, #profile-initial").forEach((node) => { node.textContent = initial; });
    const handle = document.querySelector("#profile-handle");
    if (handle) handle.textContent = telegramUser.username ? `@${telegramUser.username}` : "Личное пространство NOVA";
  }

  if (input) input.addEventListener("input", updateCounter);

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const prompt = input?.value.trim() || "";
    if (!prompt) {
      if (status) {
        status.textContent = "Напиши, с чем помочь NOVA.";
        status.classList.add("error");
      }
      input?.focus();
      return;
    }

    if (new TextEncoder().encode(prompt).length > 2000) {
      if (status) {
        status.textContent = "Запрос слишком длинный. Максимум — 2000 символов.";
        status.classList.add("error");
      }
      return;
    }

    if (!tg) {
      if (status) status.textContent = "Демо-режим: запрос не отправлен. Открой NOVA через Telegram.";
      showToast("Для отправки открой Mini App из Telegram.");
      return;
    }

    try {
      tg.sendData(JSON.stringify({ version: 1, action: "ask", prompt }));
      if (status) {
        status.classList.remove("error");
        status.textContent = "Запрос отправлен. Ответ NOVA появится в этом Telegram-чате.";
      }
      if (sendButton) sendButton.disabled = true;
    } catch (_) {
      if (status) {
        status.textContent = "Не удалось отправить запрос. Закрой Mini App и открой её снова.";
        status.classList.add("error");
      }
    }
  });

  updateCounter();
})();
