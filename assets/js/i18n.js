// SPDX-License-Identifier: GPL-3.0-or-later

(function () {
  const supported = ["de", "en"];
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("lang");
  const saved = localStorage.getItem("anarchistValuesLanguage");
  const browser = (navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
  const language = supported.includes(requested) ? requested : supported.includes(saved) ? saved : browser;
  const savedTheme = localStorage.getItem("anarchistValuesTheme");

  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
  }

  window.AnarchistI18n = {
    lang: language,
    folder: function () {
      return language === "de" ? "lang/de_DE" : "lang/en_US";
    },
  };

  document.documentElement.lang = language === "de" ? "de" : "en";

  function setLanguage(nextLanguage) {
    if (!supported.includes(nextLanguage)) return;
    localStorage.setItem("anarchistValuesLanguage", nextLanguage);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", nextLanguage);
    window.location.href = url.toString();
  }

  function injectLanguageControls(ui) {
    let switcher = document.querySelector(".language-switcher");
    if (!switcher) {
      switcher = document.createElement("nav");
      switcher.className = "language-switcher";
      switcher.setAttribute("aria-label", ui.languageSwitch);
      document.body.insertBefore(switcher, document.body.firstChild);
    }
    switcher.innerHTML = "";
    supported.forEach((code) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = code === "de" ? "Deutsch" : "English";
      button.className = code === language ? "active" : "";
      button.setAttribute("aria-pressed", code === language ? "true" : "false");
      button.addEventListener("click", () => setLanguage(code));
      switcher.appendChild(button);
    });

    const themeToggle = document.createElement("label");
    themeToggle.className = "theme-toggle";
    themeToggle.title = ui.themeToggle;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("aria-label", ui.themeToggle);
    input.checked =
      savedTheme === "dark" ||
      (savedTheme !== "light" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    input.addEventListener("change", () => {
      const theme = input.checked ? "dark" : "light";
      document.documentElement.dataset.theme = theme;
      localStorage.setItem("anarchistValuesTheme", theme);
    });
    const slider = document.createElement("span");
    slider.className = "theme-slider";
    slider.setAttribute("aria-hidden", "true");
    themeToggle.append(input, slider);
    switcher.appendChild(themeToggle);
  }

  function applyUiTranslations(ui) {
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = ui[element.dataset.i18n];
      if (typeof value === "string") element.innerHTML = value;
    });
    document.querySelectorAll("[data-i18n-theme]").forEach((element) => {
      const index = Number(element.dataset.i18nTheme);
      if (ui.overviewThemes[index]) element.textContent = ui.overviewThemes[index];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const value = ui[element.dataset.i18nPlaceholder];
      if (typeof value === "string") element.placeholder = value;
    });
  }

  function applyLocalizedImages() {
    return fetch(`${window.AnarchistI18n.folder()}/value-images.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((mapping) => {
        const imagePromises = Array.from(document.querySelectorAll('img[src*="assets/values/"]')).map((image) => {
          if (!image.dataset.originalSrc) image.dataset.originalSrc = image.getAttribute("src");
          const filename = image.dataset.originalSrc.split("/").pop();
          const localizedSrc = mapping[filename] || `assets/values/${language}/${filename}`;

          return new Promise((resolve, reject) => {
            function loadImage(src, isFallback) {
              image.onload = resolve;
              image.onerror = () => {
                const englishSrc = `assets/values/en_US/${filename}`;
                if (!isFallback && src !== englishSrc) {
                  loadImage(englishSrc, true);
                } else {
                  reject(new Error(`Failed to load value image: ${src}`));
                }
              };
              image.src = src;

              if (image.complete) {
                if (image.naturalWidth > 0) resolve();
                else if (!isFallback && src !== `assets/values/en_US/${filename}`) {
                  loadImage(`assets/values/en_US/${filename}`, true);
                } else {
                  reject(new Error(`Failed to load value image: ${src}`));
                }
              }
            }

            loadImage(localizedSrc, false);
          });
        });
        return Promise.all(imagePromises);
      })
      .catch((error) => {
        console.error("Failed to load localized value images.", error);
        throw error;
      });
  }

  function applyIndexTranslations(ui) {
    const explanationBlocks = document.querySelectorAll(".explanation_bg");
    Promise.all([
      fetch(`${window.AnarchistI18n.folder()}/explanations.json`).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      }),
    ]).then(([explanations]) => {
      const axisKeys = ["unity", "specificity", "federalism", "philosophy", "methodology", "subject",
        "radicalness", "militancy", "focus", "genders", "progress", "structure"];
      let axisIndex = 0;

      explanationBlocks.forEach((block, blockIndex) => {
        const theme = block.querySelector(".theme");
        if (theme) theme.textContent = ui.explanations.themes[blockIndex];

        block.querySelectorAll(".spacer").forEach((spacer, spacerIndex) => {
          const key = axisKeys[axisIndex++];
          const axisName = spacer.querySelector(".axis_name");
          const leftValue = spacer.querySelector(".explanation_blurb_left .value");
          const rightValue = spacer.querySelector(".explanation_blurb_right .value");
          const leftBlurb = spacer.querySelector(".explanation_blurb_left .blurb-text");
          const rightBlurb = spacer.querySelector(".explanation_blurb_right .blurb-text");

          if (axisName) {
            const globalAxisIndex = axisIndex - 1;
            const color = ui.axisColors[globalAxisIndex];
            axisName.innerHTML =
              '<strong style="color: ' + color + '">' +
              ui.explanations.axes[blockIndex][spacerIndex] +
              "</strong>";
          }
          if (leftValue) leftValue.innerHTML = "<strong>" + ui.explanations.leftValues[blockIndex][spacerIndex] + "</strong>";
          if (rightValue) rightValue.innerHTML = "<strong>" + ui.explanations.rightValues[blockIndex][spacerIndex] + "</strong>";
          let bullets = explanations.axes[key] ? explanations.axes[key].bullets : null;
          if (bullets && leftBlurb) leftBlurb.textContent = bullets[0];
          if (bullets && rightBlurb) rightBlurb.textContent = bullets[1];
        });
      });
    }).catch((error) => console.error("Failed to load localized explanations.", error));
  }

  window.AnarchistI18n.ready = fetch(`${window.AnarchistI18n.folder()}/ui.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((ui) => {
      window.AnarchistI18n.ui = ui;
      document.title = ui.title;
      injectLanguageControls(ui);
      applyUiTranslations(ui);
      if (document.querySelector(".explanation_bg")) applyIndexTranslations(ui);
      return applyLocalizedImages().then(() => ui);
    })
    .catch((error) => {
      console.error("Failed to load translations.", error);
      throw error;
    });
})();
