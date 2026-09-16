/* Journey UI — the streak chip every Lab app mounts (OPUS-33 P1, UI half).
   Part of Play Well Lab (Thomas Music Studio).

   Purely additive: creates its own fixed-position element and appends it to
   <body>. Never touches an app's existing DOM, so dropping this into an
   already-shipped app carries no layout risk. Requires journey.js to be
   loaded first (script tag order matters).

   Usage, at the end of body, after journey.js:
     <script src="journey.js"></script>
     <script src="journey-ui.js"></script>
     <script>JourneyUI.mount();</script>

   Or with options:
     JourneyUI.mount({ corner: 'bottom-left' });
*/

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(typeof Journey !== 'undefined' ? Journey : require('./journey.js'));
  } else {
    root.JourneyUI = factory(root.Journey);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Journey) {
  'use strict';

  const STYLE_ID = 'journey-ui-style';
  const CHIP_ID = 'journey-ui-chip';

  const CSS = `
#${CHIP_ID} {
  position: fixed;
  z-index: 9999;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 999px;
  background: #2B2A28;
  color: #FBF6EC;
  font-family: 'Spline Sans Mono', ui-monospace, 'Segoe UI', monospace;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  box-shadow: 0 4px 14px rgba(43,42,40,0.22);
  cursor: default;
  user-select: none;
  transition: transform 160ms ease, box-shadow 160ms ease;
}
#${CHIP_ID}:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(43,42,40,0.28); }
#${CHIP_ID}.journey-ui-bottom-right { right: 14px; bottom: 14px; }
#${CHIP_ID}.journey-ui-bottom-left  { left: 14px;  bottom: 14px; }
#${CHIP_ID}.journey-ui-top-right    { right: 14px; top: 14px; }
#${CHIP_ID}.journey-ui-top-left     { left: 14px;  top: 14px; }
#${CHIP_ID} .journey-ui-flame { color: #F4A93C; }
#${CHIP_ID} .journey-ui-zero { color: #8a8884; }
@media (max-width: 480px) {
  #${CHIP_ID} { font-size: 11.5px; padding: 6px 10px; }
}
`;

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function render() {
    const s = Journey.getStreakState();
    const active = s.days > 0;
    const flameClass = active ? 'journey-ui-flame' : 'journey-ui-zero';
    const dayWord = s.days === 1 ? 'day' : 'days';
    const minutesNote = s.minutesToday > 0 ? ` &middot; ${s.minutesToday} min today` : '';
    return `<span class="${flameClass}">&#128293;</span><span>${s.days} ${dayWord}${minutesNote}</span>`;
  }

  let _corner = 'bottom-right';
  let _chip = null;

  function mount(options) {
    if (typeof document === 'undefined') return null; // no-op outside a browser (tests, Node)
    options = options || {};
    _corner = options.corner || 'bottom-right';

    ensureStyle();
    _chip = document.getElementById(CHIP_ID);
    if (!_chip) {
      _chip = document.createElement('div');
      _chip.id = CHIP_ID;
      _chip.setAttribute('aria-live', 'polite');
      _chip.setAttribute('title', 'Your Play Well practice streak, across every Lab tool');
      document.body.appendChild(_chip);
    }
    _chip.className = 'journey-ui-' + _corner;
    _chip.innerHTML = render();
    return _chip;
  }

  /** Call after recording minutes/attempts so the chip reflects the new state
   * without a page reload. Safe to call even if mount() was never called. */
  function refresh() {
    if (_chip) _chip.innerHTML = render();
  }

  function unmount() {
    if (_chip && _chip.parentNode) _chip.parentNode.removeChild(_chip);
    _chip = null;
  }

  return { mount, refresh, unmount };
});
