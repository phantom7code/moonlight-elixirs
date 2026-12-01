/* Early theme & standalone detection before first paint to prevent theme flash on launch. */
(function () {
  try {
    var root = document.documentElement;
    var isStandalone =
      window.navigator.standalone === true ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches);
    if (isStandalone) {
      root.classList.add('is-standalone');
    }

    var raw = window.localStorage.getItem('moonlight-elixirs-save-v1');
    if (!raw) return;
    var parsed = JSON.parse(raw);
    var settings = parsed && typeof parsed === 'object' ? parsed.settings : null;
    if (!settings || typeof settings !== 'object') return;

    var themeColors = {
      'candlelit-apothecary': '#1d1527',
      'moonlit-greenhouse': '#0d1d1c',
      'starlight-observatory': '#090d1e',
      'sunlit-tea-parlor': '#f7f1e7',
      'crystal-cave': '#14102b',
    };
    var validPalettes = {
      'apothecary-gems': true,
      'soft-pastels': true,
      'botanical-earth': true,
      'classic-vibrant': true,
    };

    if (typeof settings.theme === 'string' && Object.prototype.hasOwnProperty.call(themeColors, settings.theme)) {
      root.setAttribute('data-theme', settings.theme);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', themeColors[settings.theme]);
      }
    }
    if (typeof settings.palette === 'string' && Object.prototype.hasOwnProperty.call(validPalettes, settings.palette)) {
      root.setAttribute('data-palette', settings.palette);
    }
  } catch (_) {}
})();
