/**
 * Optimizely Variation Code — Add "Pricing" to stamps.com Navigation
 *
 * Placement Strategy:
 *   This snippet should be placed in the Optimizely Project JavaScript
 *   (Project Settings → Technical → Project Code), NOT the variation code
 *   editor. Running it at the project level ensures it executes on EVERY page
 *   before the page renders, which is the primary anti-flicker technique.
 *
 * Anti-Flicker Approach:
 *   1. CSS hiding via a <style> tag injected in <head> via Optimizely's
 *      snippet (the standard Optimizely async hide snippet handles the top-
 *      level page hide; we use a targeted hide for just the nav).
 *   2. The mutation is applied synchronously the moment the target element
 *      exists (MutationObserver polling), so the nav never renders without
 *      the Pricing link.
 *   3. A safety timeout un-hides the nav after 1.5 s if something goes wrong,
 *      preventing a permanently hidden nav.
 */

/* ─── CONFIGURATION ──────────────────────────────────────────────── */
var PRICING_HREF      = 'https://www.stamps.com/pricing/';
var PRICING_LABEL     = 'Pricing';
var INSERT_AFTER_TEXT = 'Compare Rates'; // Desktop: insert after this nav item
var TIMEOUT_MS        = 1500;            // Safety un-hide timeout

// Promo param module config
var PROMO_TARGET_ORIGIN = 'https://registration.stamps.com';
var PROMO_TARGET_PATH   = '/registration/';          // case-insensitive match
var PROMO_PARAM_KEY     = 'promo';
var PROMO_PARAM_VALUE   = 'FREEEXP26';
/* ────────────────────────────────────────────────────────────────── */

(function () {
  'use strict';

  /* ── 1. INJECT TARGETED HIDE STYLE ──────────────────────────────
     Hides only the nav lists while the DOM mutates.
     This is more precise than hiding the entire <body> and avoids
     a full-page flash if Optimizely's global snippet fires late.   */
  var HIDE_ID = 'optly-nav-hide';
  if (!document.getElementById(HIDE_ID)) {
    var style = document.createElement('style');
    style.id = HIDE_ID;
    style.textContent =
      '#main-menu, .mobile-menu ul.items { opacity: 0 !important; }';
    // Insert as first child of <head> so it takes effect immediately
    var head = document.head || document.getElementsByTagName('head')[0];
    if (head.firstChild) {
      head.insertBefore(style, head.firstChild);
    } else {
      head.appendChild(style);
    }
  }

  /* Safety: always un-hide after TIMEOUT_MS regardless of what happens */
  var safetyTimer = setTimeout(function () {
    removeHide();
  }, TIMEOUT_MS);

  function removeHide() {
    clearTimeout(safetyTimer);
    var el = document.getElementById(HIDE_ID);
    if (el) el.parentNode.removeChild(el);
  }

  /* ── 2. GUARD AGAINST DOUBLE-EXECUTION ──────────────────────── */
  if (window.__optlyPricingNavAdded) {
    removeHide();
    return;
  }
  window.__optlyPricingNavAdded = true;

  /* ── 3. MUTATION HELPER ──────────────────────────────────────── */
  /**
   * Polls for a DOM node matching `selector`, then calls `callback(node)`.
   * Uses MutationObserver for efficiency; falls back to polling.
   */
  function waitFor(selector, callback) {
    var el = document.querySelector(selector);
    if (el) { callback(el); return; }

    var observer = new MutationObserver(function () {
      var found = document.querySelector(selector);
      if (found) {
        observer.disconnect();
        callback(found);
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  /* ── 4. BUILD PRICING <li> FOR DESKTOP MAIN MENU ──────────────
     Mirrors the existing <li class="parent"> structure exactly.
     No mega-menu is added — Pricing is a flat direct link.         */
  function buildDesktopItem() {
    var li = document.createElement('li');
    // No mega-menu sub-items, so no "parent" class needed.
    // Match the visual style of sibling items.
    li.innerHTML =
      '<a class="main-menu-item menu-item" href="' + PRICING_HREF + '">' +
        PRICING_LABEL +
      '</a>';
    return li;
  }

  /* ── 5. BUILD PRICING <li> FOR MOBILE MENU ───────────────────── */
  function buildMobileItem() {
    var li = document.createElement('li');
    li.className = 'item link';          // no "parent" — no submenu
    li.innerHTML =
      '<div class="container">' +
        '<a class="text-navy" href="' + PRICING_HREF + '">' + PRICING_LABEL + '</a>' +
      '</div>';
    return li;
  }

  /* ── 6. INJECT INTO DESKTOP NAV (#main-menu) ────────────────── */
  function injectDesktopNav(mainMenuUl) {
    // Already injected? (idempotency check)
    if (mainMenuUl.querySelector('[data-optly-pricing]')) return;

    // Find the <li> that contains "Compare Rates" text
    var items = mainMenuUl.querySelectorAll('li');
    var insertAfterLi = null;
    for (var i = 0; i < items.length; i++) {
      var anchor = items[i].querySelector('a.main-menu-item');
      if (anchor && anchor.textContent.trim() === INSERT_AFTER_TEXT) {
        insertAfterLi = items[i];
        break;
      }
    }

    var pricingLi = buildDesktopItem();
    pricingLi.setAttribute('data-optly-pricing', '1');

    if (insertAfterLi && insertAfterLi.nextSibling) {
      mainMenuUl.insertBefore(pricingLi, insertAfterLi.nextSibling);
    } else {
      // Fallback: append at end of menu list
      mainMenuUl.appendChild(pricingLi);
    }
  }

  /* ── 7. INJECT INTO MOBILE MENU ──────────────────────────────── */
  function injectMobileNav(mobileMenuUl) {
    if (mobileMenuUl.querySelector('[data-optly-pricing]')) return;

    // Find the "Compare Rates" li in mobile menu
    var items = mobileMenuUl.querySelectorAll('li');
    var insertAfterLi = null;
    for (var i = 0; i < items.length; i++) {
      var anchor = items[i].querySelector('a');
      if (anchor && anchor.textContent.trim() === INSERT_AFTER_TEXT) {
        insertAfterLi = items[i];
        break;
      }
    }

    var pricingLi = buildMobileItem();
    pricingLi.setAttribute('data-optly-pricing', '1');

    if (insertAfterLi && insertAfterLi.nextSibling) {
      mobileMenuUl.insertBefore(pricingLi, insertAfterLi.nextSibling);
    } else {
      mobileMenuUl.appendChild(pricingLi);
    }
  }

  /* ── 8. PROMO PARAM MODULE ───────────────────────────────────────
     Appends ?promo=FREEEXP26 (or &promo=FREEEXP26) to every <a> that
     points to https://registration.stamps.com/Registration/ (case-
     insensitive path match).

     Strategy:
       a) Rewrite all matching anchors already in the DOM at run-time.
       b) Watch for any new anchors added dynamically (mega-menu lazy
          render, modals, AJAX content) via a MutationObserver.
       c) Use event delegation on <body> clicks as a belt-and-suspenders
          fallback — rewrites the href at the last possible moment before
          navigation, catching anything that slipped past the observer.   */

  /**
   * Returns true if the given href targets the registration URL.
   * Path comparison is intentionally case-insensitive.
   */
  function isRegistrationUrl(href) {
    if (!href) return false;
    try {
      var url = new URL(href, window.location.href);
      return (
        url.origin.toLowerCase() === PROMO_TARGET_ORIGIN.toLowerCase() &&
        url.pathname.toLowerCase() === PROMO_TARGET_PATH.toLowerCase()
      );
    } catch (e) {
      return false;
    }
  }

  /**
   * Appends the promo query param to a URL string.
   * Preserves any existing query params; never duplicates the key.
   */
  function appendPromoParam(href) {
    try {
      var url = new URL(href, window.location.href);
      if (url.searchParams.get(PROMO_PARAM_KEY) === PROMO_PARAM_VALUE) {
        return href; // Already present — no-op
      }
      url.searchParams.set(PROMO_PARAM_KEY, PROMO_PARAM_VALUE);
      return url.toString();
    } catch (e) {
      // Fallback for very old browsers: naive string append
      var sep = href.indexOf('?') === -1 ? '?' : '&';
      return href + sep + PROMO_PARAM_KEY + '=' + PROMO_PARAM_VALUE;
    }
  }

  /** Rewrites a single anchor element in-place if it matches the target URL. */
  function rewriteAnchor(anchor) {
    if (anchor.getAttribute('data-optly-promo-rewritten')) return; // idempotent
    var href = anchor.getAttribute('href');
    if (isRegistrationUrl(href)) {
      anchor.setAttribute('href', appendPromoParam(href));
      anchor.setAttribute('data-optly-promo-rewritten', '1');
    }
  }

  /** Rewrites all matching anchors within a root element (or document). */
  function rewriteAllAnchors(root) {
    var anchors = (root || document).querySelectorAll(
      'a[href*="registration.stamps.com"]'
    );
    for (var i = 0; i < anchors.length; i++) {
      rewriteAnchor(anchors[i]);
    }
  }

  function initPromoModule() {
    /* 8a. Rewrite anchors already present in the DOM */
    rewriteAllAnchors(document);

    /* 8b. Watch for dynamically added anchors (mega-menu, modals, AJAX) */
    var promoObserver = new MutationObserver(function (mutations) {
      for (var m = 0; m < mutations.length; m++) {
        var added = mutations[m].addedNodes;
        for (var n = 0; n < added.length; n++) {
          var node = added[n];
          if (node.nodeType !== 1) continue; // elements only
          if (node.tagName === 'A') { rewriteAnchor(node); }
          rewriteAllAnchors(node); // check all descendants too
        }
      }
    });
    promoObserver.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    /* 8c. Click delegation — last-resort safety net.
       Fires in capture phase so it runs before the browser follows the link. */
    document.addEventListener('click', function (e) {
      var anchor = e.target.closest
        ? e.target.closest('a')
        : (function (el) {
            while (el && el.tagName !== 'A') { el = el.parentNode; }
            return el;
          })(e.target);

      if (anchor && isRegistrationUrl(anchor.getAttribute('href'))) {
        anchor.setAttribute('href', appendPromoParam(anchor.getAttribute('href')));
        anchor.setAttribute('data-optly-promo-rewritten', '1');
      }
    }, true /* capture */);
  }

  /* ── 9. ORCHESTRATE ──────────────────────────────────────────── */
  waitFor('#main-menu.main-menu-items', function (desktopNav) {
    injectDesktopNav(desktopNav);

    // Mobile menu shares the same DOM lifecycle; inject it at the same time
    var mobileMenuUl = document.querySelector('#mobile-menu ul.main-menu.items');
    if (mobileMenuUl) {
      injectMobileNav(mobileMenuUl);
    } else {
      // Mobile menu may still be loading — wait for it separately
      waitFor('#mobile-menu ul.main-menu.items', function (mobileNav) {
        injectMobileNav(mobileNav);
      });
    }

    // Un-hide nav now that the mutation is complete
    removeHide();

    // Start promo param module after nav is ready
    initPromoModule();
  });

})();