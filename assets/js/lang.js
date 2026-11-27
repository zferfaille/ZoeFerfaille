/*!
 * lang.js : gestion de la langue FR / EN, partagée par toutes les pages du portfolio
 *
 * Utilisation (à placer en fin de <body>, avant bootstrap.bundle.min.js) :
 *   <script src="assets/js/lang.js"></script>
 *
 * Dans le HTML :
 *   - Texte :      <h2 data-fr="Réalisations" data-en="Projects"></h2>
 *   - Attribut :   <img data-fr-src="a_fr.png" data-en-src="a_en.png" data-fr-alt="…" data-en-alt="…">
 *                  (attributs gérés : src, href, alt, aria-label, title)
 *   - Sélecteur :  <button data-lang-value="fr">Français</button>
 *
 * La langue choisie est mémorisée dans le navigateur (localStorage) : elle est donc
 * identique sur l'index et sur les pages use case. Langue par défaut : français.
 * Un lien partagé peut aussi forcer la langue : index.html?lang=en
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'portfolio-lang';
  var DEFAULT_LANG = 'fr';
  var SUPPORTED = ['fr', 'en'];
  var TRANSLATABLE_ATTRS = ['src', 'href', 'alt', 'aria-label', 'title'];

  function isSupported(lang) {
    return SUPPORTED.indexOf(lang) !== -1;
  }

  // localStorage peut être indisponible (navigation privée stricte, cookies bloqués…)
  function readStoredLang() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* on ignore : la langue ne sera simplement pas mémorisée */
    }
  }

  // Le libellé accessible du bouton de thème est composé par color-modes.js :
  // on le recalcule pour qu'il suive la langue courante.
  function syncThemeToggleLabel() {
    var toggle = document.getElementById('bd-theme');
    var label = document.getElementById('bd-theme-text');
    var active = document.querySelector('[data-bs-theme-value].active');
    if (toggle && label && active) {
      toggle.setAttribute('aria-label', label.textContent.trim() + ' (' + active.textContent.trim() + ')');
    }
  }

  function applyLanguage(lang) {
    document.documentElement.lang = lang;

    // 1. Contenu texte / HTML
    document.querySelectorAll('[data-fr], [data-en]').forEach(function (el) {
      var text = el.getAttribute('data-' + lang);
      if (text !== null) el.innerHTML = text;
    });

    // 2. Attributs (images, liens, libellés accessibles…)
    TRANSLATABLE_ATTRS.forEach(function (attr) {
      var selector = '[data-fr-' + attr + '], [data-en-' + attr + ']';
      document.querySelectorAll(selector).forEach(function (el) {
        var value = el.getAttribute('data-' + lang + '-' + attr);
        if (value !== null) el.setAttribute(attr, value);
      });
    });

    // 3. État du sélecteur de langue (coche + aria-pressed)
    document.querySelectorAll('[data-lang-value]').forEach(function (btn) {
      var isActive = btn.getAttribute('data-lang-value') === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    syncThemeToggleLabel();

    // Permet aux pages de réagir (ex. recalculer des largeurs après changement de texte)
    document.dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: lang } }));
  }

  // Change la langue ET la mémorise
  function setLanguage(lang) {
    if (!isSupported(lang)) return;
    storeLang(lang);
    applyLanguage(lang);
  }

  function init() {
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (isSupported(fromUrl)) {
      setLanguage(fromUrl);
      return;
    }
    var stored = readStoredLang();
    applyLanguage(isSupported(stored) ? stored : DEFAULT_LANG);
  }

  // Boutons de langue : <button data-lang-value="fr|en">
  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-lang-value]');
    if (btn) setLanguage(btn.getAttribute('data-lang-value'));
  });

  // Compatibilité avec les anciens onclick="changeLanguage('en')" / "translatePage('en')"
  window.setLanguage = setLanguage;
  window.changeLanguage = setLanguage;
  window.translatePage = setLanguage;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
