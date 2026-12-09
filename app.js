(() => {
  const tg = window.Telegram?.WebApp;
  const form = document.querySelector("#prompt-form");
  const input = document.querySelector("#prompt");
  const counter = document.querySelector("#counter");
  const status = document.querySelector("#status");
  const sendButton = document.querySelector("#send-button");

  if (!form || !input || !counter || !status || !sendButton) return;

  if (tg) {
    tg.ready();
    tg.expand();
    const theme = tg.themeParams || {};
    const root = document.documentElement;
    if (theme.bg_color) root.style.setProperty("--tg-bg", theme.bg_color);
    if (theme.text_color) root.style.setProperty("--tg-text", theme.text_color);
    if (theme.hint_color) root.style.setProperty("--tg-hint", theme.hint_color);
    if (theme.button_color) root.style.setProperty("--accent", theme.button_color);
    if (theme.button_text_color) root.style.setProperty("--accent-ink", theme.button_text_color);
    if (theme.secondary_bg_color) root.style.setProperty("--surface", theme.secondary_bg_color);
  } else {
    status.textContent = "Предпросмотр: откройте Mini App через кнопку в Telegram, чтобы отправить запрос боту.";
  }

  const updateCounter = () => {
    counter.textContent = `${input.value.length} / 2000`;
  };

  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.prompt || "";
      updateCounter();
      input.focus();
    });
  });

  input.addEventListener("input", updateCounter);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const prompt = input.value.trim();

    if (!prompt) {
      status.textContent = "Напишите запрос перед отправкой.";
      status.classList.add("error");
      input.focus();
      return;
    }

    if (new TextEncoder().encode(prompt).length > 2000) {
      status.textContent = "Запрос слишком длинный. Максимум — 2000 символов.";
      status.classList.add("error");
      return;
    }

    status.classList.remove("error");
    sendButton.disabled = true;

    if (!tg) {
      status.textContent = "Демо-режим: сообщение не отправлено. Откройте NOVA через Telegram.";
      sendButton.disabled = false;
      return;
    }

    try {
      tg.sendData(JSON.stringify({ version: 1, action: "ask", prompt }));
      status.textContent = "Запрос отправлен. Ответ NOVA появится в чате.";
    } catch (error) {
      status.textContent = "Не удалось отправить запрос. Закройте Mini App и откройте его снова.";
      status.classList.add("error");
      sendButton.disabled = false;
    }
  });

  updateCounter();
})();
