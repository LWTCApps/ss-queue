/*
 * LWTC Student Services Queue — shared look & feel (brand themes + responsive layout)
 * ------------------------------------------------------------------
 * Loaded with a plain <script src="Data/ssq-shared.js"> tag BEFORE the main app script on every page
 * (main console and the Testing Center page), so it must stay ordinary browser JavaScript.
 *
 *   SSQ.applyTheme(THEME)   copies the active brand's colors / fonts / logos into the page's THEME object
 *   SSQ.syncBrand(url)      asks the Worker which brand the admin picked; if it changed, remembers it and reloads once
 *
 * Brands
 *   classic   the look the site shipped with
 *   official  the LWTC brand guide (https://lwtc-brandguide.lwtc.app/): wordmark ink #231F20, the four hues
 *             (orange / green / gold / blue), Source Sans 3 for text, Alfa Slab One (the guide's approved
 *             alternate to ITC Neue Aachen Pro Bold) for headlines, 4 / 12 / 48 px corner radii, 4-8-16-24-48 spacing.
 *
 * The admin picks the brand on the Admin tab; the Worker stores it. The choice is also cached in this
 * browser (localStorage) so the first paint already uses the right look — no flash of the wrong brand.
 */
(function () {
  "use strict";

  var LS_KEY = "ssq-brand";

  var BRANDS = {
    classic: {
      label: "Classic (current site look)",
      description: "The blue, green and orange look the site shipped with, with Poppins and Inter type.",
      swatches: ["#00AEEF", "#8DC63F", "#F0781E", "#26313A"],
      fontsHref: "https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap",
      tokens: {
        bg: "#F4F8FA", panel: "#FFFFFF", border: "#DEE7EC",
        primary: "#00AEEF", primaryDark: "#0089BE",
        green: "#8DC63F", greenDark: "#6BA82E", orange: "#F0781E", red: "#B41E1E",
        ink: "#26313A", slate: "#5B6870", slateDim: "#93A0A7",
        footer: "#132430", footerText: "#C7D3D9",
        fontDisplay: "'Poppins', sans-serif", fontHead: "'Poppins', sans-serif", fontBody: "'Inter', sans-serif",
        radius: 12, logoHeader: null, logoFooter: null,
        heat: "linear-gradient(90deg, #B41E1E 0%, #F0781E 30%, #F2C230 55%, #8DC63F 100%)",
        primaryHover: "#0089BE", themeColor: "#00AEEF"
      }
    },
    official: {
      label: "Official LWTC brand guide",
      description: "The college's brand colors (orange, green, gold, blue on warm black ink), Source Sans 3 text, Alfa Slab One headlines, and the official wordmark.",
      swatches: ["#3A7B96", "#92B547", "#F37026", "#FBB14A", "#231F20"],
      fontsHref: "https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Roboto+Slab:wght@700&family=Source+Sans+3:wght@400;600;700&display=swap",
      tokens: {
        bg: "#F5F6F6", panel: "#FFFFFF", border: "#E0E3E5",
        // The guide's blue (#4691A9, ends #54ADC3 -> #3A7B96) is too light for white button text (3.6:1),
        // so buttons and links use the deep end of the blue ramp (4.7:1). The mid blue is used for accents.
        primary: "#3A7B96", primaryDark: "#2D6178",
        green: "#6EA141", greenDark: "#587F33", orange: "#F37026", red: "#B41E1E",
        ink: "#231F20", slate: "#55595C", slateDim: "#767B7F",
        footer: "#231F20", footerText: "#D9DCDE",
        fontDisplay: "'Alfa Slab One', 'Roboto Slab', Georgia, serif",
        fontHead: "'Source Sans 3', 'Segoe UI', Arial, sans-serif",
        fontBody: "'Source Sans 3', 'Segoe UI', Arial, sans-serif",
        radius: 12,
        logoHeader: "/assets/logos/svg/lwtc-logo.svg",
        logoFooter: "/assets/logos/svg/lwtc-logo-reversed.svg",
        heat: "linear-gradient(90deg, #F58220 0%, #F05A2B 22%, #FBB14A 45%, #92B547 72%, #4691A9 100%)",
        primaryHover: "#2D6178", themeColor: "#3A7B96"
      }
    }
  };

  function validBrand(b) { return Object.prototype.hasOwnProperty.call(BRANDS, b) ? b : null; }
  function stored() { try { return validBrand(localStorage.getItem(LS_KEY)); } catch (e) { return null; } }
  function remember(b) { try { localStorage.setItem(LS_KEY, b); } catch (e) { /* private mode */ } }

  var active = stored() || "classic";

  // ---- stylesheet (fonts, responsive layout, brand hooks) ------------------------------------------------
  function css(t) {
    return [
      ":root{--ssq-primary:" + t.primary + ";--ssq-primary-hover:" + t.primaryHover + ";--ssq-heat:" + t.heat + ";--ssq-pad:clamp(12px,3vw,48px);}",
      "html{-webkit-text-size-adjust:100%;text-size-adjust:100%;}",
      "html,body{width:100%;min-height:100%;margin:0;}",
      "body{overflow-x:hidden;font-family:" + t.fontBody + ";}",
      "#ssq-root{width:100%;min-height:100vh;min-height:100dvh;}",
      // Pages ask for "100vh"; on phones that is taller than the visible area (address bar) — use dynamic height.
      "[style*='min-height: 100vh']{min-height:100dvh !important;}",
      // Fill the window instead of sitting in a narrow centered column.
      "[style*='max-width: 960px'],[style*='max-width: 900px']{max-width:none !important;}",
      "[style*='max-width: 480px']{max-width:min(100%,720px) !important;}",
      "[style*='max-width: 1400px']{max-width:none !important;}",
      "[style*='max-width: 640px']{max-width:min(100%,960px) !important;}",
      "img,svg{max-width:100%;}",
      ".ssq-heat-bar{background:var(--ssq-heat) !important;}",
      ".ssq-btn-primary:hover{background:var(--ssq-primary-hover) !important;}",
      ".ssq-tabs{max-width:100%;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;}",
      ".ssq-tabs::-webkit-scrollbar{display:none;}",
      ".ssq-tabs>*{flex:0 0 auto;white-space:nowrap;}",
      ".ssq-fluid-card{flex:1 1 240px;max-width:420px;min-width:min(240px,100%);}",
      ".ssq-admin-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:14px;}",
      "@media (max-width:900px){.ssq-staff-grid{grid-template-columns:1fr !important;}}",
      "@media (max-width:760px){",
      "  input,select,textarea{font-size:16px !important;}",           // stops iOS zooming into fields
      "  button,select,input[type=time],input[type=text],input[type=email]{min-height:40px;}",
      "  [style*='padding: 28px 22px']{padding:20px 16px !important;}",
      "}",
      "@media (max-width:420px){.ssq-hide-xs{display:none !important;}}",
      "@supports (padding:max(0px)){",
      "  body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);padding-bottom:env(safe-area-inset-bottom);}",
      "}"
    ].join("\n");
  }

  function ensureHead(brandKey) {
    var b = BRANDS[brandKey];
    if (!document || !document.head) return;
    var st = document.getElementById("ssq-shared-css");
    if (!st) { st = document.createElement("style"); st.id = "ssq-shared-css"; document.head.appendChild(st); }
    st.textContent = css(b.tokens);
    if (!document.getElementById("ssq-brand-fonts")) {
      var l = document.createElement("link");
      l.id = "ssq-brand-fonts"; l.rel = "stylesheet"; l.href = b.fontsHref;
      document.head.appendChild(l);
    } else {
      document.getElementById("ssq-brand-fonts").href = b.fontsHref;
    }
    var m = document.querySelector("meta[name=theme-color]");
    if (m) m.setAttribute("content", b.tokens.themeColor);
    var vp = document.querySelector("meta[name=viewport]");
    if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, viewport-fit=cover");
  }

  var SSQ = {
    BRANDS: BRANDS,
    get brand() { return active; },

    // Called once, right after the page's THEME object is created.
    applyTheme: function (THEME) {
      var t = BRANDS[active].tokens;
      for (var k in t) if (Object.prototype.hasOwnProperty.call(t, k)) THEME[k] = t[k];
      ensureHead(active);
      return THEME;
    },

    // Ask the Worker which brand is selected. A change is remembered and the page reloads once so every
    // component repaints with the new tokens. Silent when offline / no Worker (preview mode).
    syncBrand: function (base) {
      if (!base || typeof fetch !== "function") return Promise.resolve(active);
      return fetch(base + "/config", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var b = j && validBrand(j.brand);
          if (b && b !== active) {
            remember(b);
            try { if (typeof window !== "undefined" && !window.__ssqNoReload) window.location.reload(); } catch (e) { /* ignore */ }
          } else if (b) {
            remember(b);
          }
          return active;
        })
        .catch(function () { return active; });
    },

    // The admin screen uses this so the new brand shows immediately after saving.
    remember: function (b) { if (validBrand(b)) remember(b); }
  };

  window.SSQ = SSQ;
  ensureHead(active);
})();
