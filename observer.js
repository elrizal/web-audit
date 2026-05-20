/* ============================================================
   Optimizely Experiment — .card-illustration Fade In Up
   Paste into the Experiment JS editor (Custom Code / Variation JS)
   ============================================================ */

(function () {
  /* ── 1. Inject CSS ── */
  var style = document.createElement('style');
  style.textContent = [
    '.bottom {',
    '  opacity: 0;',
    '  transform: translateY(40px);',
    '  transition: opacity 0.6s ease, transform 0.6s ease;',
    '  will-change: opacity, transform;',
    '}',
    '.bottom.ci-animated {',
    '  opacity: 1 !important;',
    '  transform: translateY(0) !important;',
    '}',
       '.thumbnail.contain.ci-animated {',
    '  opacity: 1 !important;',
    '  transform: translateY(0) !important;',
    '}',
    /* Stagger siblings — nth-child within the same parent document.querySelectorAll('.thumbnail.contain') */
    '.bottom:nth-child(1) { transition-delay: 0s; }',
    '.bottom:nth-child(2) { transition-delay: 0.12s; }',
    '.bottom:nth-child(3) { transition-delay: 0.24s; }',
    '.bottom:nth-child(4) { transition-delay: 0.36s; }',
    '.bottom:nth-child(5) { transition-delay: 0.48s; }',
     '.thumbnail.contain:nth-child(1) { transition-delay: 0s; }',
    '.thumbnail.contain:nth-child(2) { transition-delay: 0.12s; }',
    '.thumbnail.contain:nth-child(3) { transition-delay: 0.24s; }',
  ].join('\n');
  document.head.appendChild(style);

  /* ── 2. IntersectionObserver — triggers the animation ── */
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('ci-animated');
          /* Once animated, stop watching — holds the animated state forever */
          io.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,   /* trigger when 15% of the card is visible */
      rootMargin: '0px 0px -40px 0px'  /* slight offset from bottom edge */
    }
  );

  /* ── 3. Observe all current .card-illustration elements ── */
  function observeCards() {
    document.querySelectorAll('.bottom').forEach(function (el) {
      /* Skip cards already animated (e.g. above the fold on load) */
      if (!el.classList.contains('ci-animated')) {
        io.observe(el);
      }
    });
        document.querySelectorAll('.thumbnail.contain').forEach(function (el) {
      /* Skip cards already animated (e.g. above the fold on load) */
      if (!el.classList.contains('ci-animated')) {
        io.observe(el);
      }
    });
  }

  /* ── 4. MutationObserver — catches cards injected after page load ── */
  var mo = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if (node.nodeType !== 1) return; /* elements only */
        /* Check if the added node itself is a card */
        if (node.classList && node.classList.contains('bottom') || node.classList && node.classList.contains('.thumbnail.contain')) {
          if (!node.classList.contains('ci-animated')) {
            io.observe(node);
          }
        }
        /* Also check descendants within the added node */
        node.querySelectorAll && node.querySelectorAll('.bottom').forEach(function (el) {
          if (!el.classList.contains('ci-animated')) {
            io.observe(el);
          }
        });
                node.querySelectorAll && node.querySelectorAll('.thumbnail.contain').forEach(function (el) {
          if (!el.classList.contains('ci-animated')) {
            io.observe(el);
          }
        });
      });
    });
  });

  /* ── 5. Wire everything up once the DOM is ready ── */
  function init() {
    observeCards();
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();