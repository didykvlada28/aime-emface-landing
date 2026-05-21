(function () {
  document.documentElement.classList.add("js-reveal");

  function lockHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    header.style.position = "fixed";
    header.style.top = "0";
    header.style.left = "0";
    header.style.right = "0";
    header.style.width = "100%";
    header.style.zIndex = "9999";
    header.style.maxWidth = "100vw";
  }

  lockHeader();
  window.addEventListener("scroll", lockHeader, { passive: true });
  window.addEventListener("resize", lockHeader, { passive: true });

  const PHONE = "35799977871";
  const STORAGE_KEY = "aimie-lang";
  const META_LEAD_EVENT = "Lead";
  const LEAD_CLICK_SELECTOR =
    "a.btn, a.btn--whatsapp, a.side-wa, a.bottom-cta__btn, button.lang-switch__btn, a[href^='tel:']";
  let currentLang = "en";

  function trackMetaLead() {
    if (typeof window.fbq === "function") {
      window.fbq("track", META_LEAD_EVENT);
    }
  }

  function initMetaLeadTracking() {
    document.addEventListener(
      "click",
      (e) => {
        const el = e.target.closest(LEAD_CLICK_SELECTOR);
        if (el) trackMetaLead();
      },
      true
    );
  }

  function getNested(obj, path) {
    return path.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), obj);
  }

  function t(lang, key) {
    if (!window.I18N || !window.I18N[lang]) return null;
    return getNested(window.I18N[lang], key);
  }

  function whatsappUrl(type, lang) {
    const msg = t(lang, `wa.${type}`) || t(lang, "wa.book");
    return `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
  }

  function bindWhatsApp() {
    document.querySelectorAll(".btn--whatsapp, .side-wa, .bottom-cta__btn").forEach((el) => {
      const type = el.dataset.wa || "book";
      el.href = whatsappUrl(type, currentLang);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
  }

  function applyList(lang, listKey) {
    const items = t(lang, listKey);
    if (!items || !Array.isArray(items)) return;
    document.querySelectorAll(`[data-i18n-list="${listKey}"]`).forEach((ul) => {
      ul.querySelectorAll("li").forEach((li, i) => {
        if (items[i]) li.textContent = items[i];
      });
    });
  }

  function setLang(lang) {
    if (!window.I18N || !window.I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);

    document.documentElement.lang = lang;

    const title = t(lang, "meta.title");
    const desc = t(lang, "meta.description");
    if (title) document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && desc) metaDesc.setAttribute("content", desc);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      const value = t(lang, key);
      if (value != null) el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.dataset.i18nAlt;
      const value = t(lang, `alts.${key}`);
      if (value) el.setAttribute("alt", value);
    });

    const listKeys = [
      "whatIs.bullets",
      "during.benefits",
      "results.bullets",
      "whoFor.bullets",
    ];
    listKeys.forEach((key) => applyList(lang, key));

    const sideWa = document.querySelector(".side-wa");
    if (sideWa) {
      const aria = t(lang, "floating.aria");
      if (aria) sideWa.setAttribute("aria-label", aria);
    }

    const bottomBtn = document.querySelector(".bottom-cta__btn");
    if (bottomBtn) {
      const aria = t(lang, "bottomCta.aria");
      if (aria) bottomBtn.setAttribute("aria-label", aria);
    }

    document.querySelectorAll(".lang-switch__btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === lang);
      btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
    });

    bindWhatsApp();
  }

  function initLangSwitch() {
    document.querySelectorAll(".lang-switch__btn").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.lang));
    });
  }

  function revealIfInView(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.bottom > 0 && rect.top < vh * 0.92) {
      el.classList.add("is-visible");
      return true;
    }
    return false;
  }

  function initReveal() {
    const reveals = document.querySelectorAll(".reveal");
    if (!reveals.length) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -5% 0px", threshold: 0.08 }
    );

    reveals.forEach((el) => {
      if (!revealIfInView(el)) observer.observe(el);
    });
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  const browserRu = navigator.language && navigator.language.startsWith("ru");
  const initial = saved || (browserRu ? "ru" : "en");

  initMetaLeadTracking();
  initLangSwitch();
  if (window.I18N) {
    setLang(initial);
  }
  initReveal();
})();
