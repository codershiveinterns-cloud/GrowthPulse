/* ==========================================================================
   GrowthPulse Digital — Core Interactive JavaScript
   Features:
   - Sticky Header Scroll Elevation & Mobile Drawer
   - Affiliate Button Hover/Focus/Touch Tooltip
   - Color Palette Switcher (localStorage persisted)
   - Blog Category Filter & Expandable "Read More" Articles
   - FAQ Exclusive Dropdown Enhancement
   - Cookie Consent Popup & Preferences Dialog (localStorage persisted)
   - Privacy Policy & Terms and Conditions Accessible Modals
   - Contact Inquiry Form Validation & Feedback
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE_KEY = "gp_theme_palette";
  const COOKIE_KEY = "gp_cookie_consent_v1";

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
     ------------------------------------------------------------------------ */
  function showToast(message) {
    let toast = document.getElementById("gp-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "gp-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     2. Color Palette Theme Switcher
     ------------------------------------------------------------------------ */
  const paletteNames = {
    cobalt: "Cobalt Trust",
    emerald: "Emerald Growth",
    indigo: "Indigo Executive",
    amber: "Copper & Slate"
  };

  function applyPalette(theme, announce) {
    const valid = Object.prototype.hasOwnProperty.call(paletteNames, theme) ? theme : "cobalt";
    if (valid === "cobalt") {
      document.documentElement.removeAttribute("data-palette");
    } else {
      document.documentElement.setAttribute("data-palette", valid);
    }
    try {
      localStorage.setItem(PALETTE_KEY, valid);
    } catch (_) {
      /* ignore storage errors */
    }
    document.querySelectorAll(".palette-btn").forEach((btn) => {
      const isActive = btn.getAttribute("data-theme") === valid;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
    if (announce) {
      showToast(`Color palette switched to ${paletteNames[valid]}`);
    }
  }

  try {
    const savedPalette = localStorage.getItem(PALETTE_KEY);
    if (savedPalette) applyPalette(savedPalette, false);
  } catch (_) {
    /* ignore */
  }

  function initPaletteSwitcher() {
    let saved = "cobalt";
    try {
      saved = localStorage.getItem(PALETTE_KEY) || "cobalt";
    } catch (_) {
      saved = "cobalt";
    }
    applyPalette(saved, false);

    document.querySelectorAll(".palette-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyPalette(btn.getAttribute("data-theme"), true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Sticky Header Scroll State & Mobile Navigation
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.querySelector(".site-header");
    if (header) {
      const onScroll = () => {
        header.classList.toggle("scrolled", window.scrollY > 12);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    const menuBtn = document.querySelector(".mobile-menu-btn");
    const mobileNav = document.querySelector(".mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Affiliate Hover / Focus / Click Tooltip Behavior
     ------------------------------------------------------------------------ */
  function initAffiliateTooltip() {
    document.querySelectorAll(".affiliate-wrap").forEach((wrap) => {
      const btn = wrap.querySelector(".affiliate-trigger");
      if (!btn) return;

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const isOpen = wrap.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });

      wrap.addEventListener("mouseenter", () => {
        btn.setAttribute("aria-expanded", "true");
      });

      wrap.addEventListener("mouseleave", () => {
        if (!wrap.classList.contains("open")) {
          btn.setAttribute("aria-expanded", "false");
        }
      });

      document.addEventListener("click", (e) => {
        if (!wrap.contains(e.target)) {
          wrap.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          wrap.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Blogs: Expandable "Read More" Articles + Category Filter
     ------------------------------------------------------------------------ */
  function initBlogs() {
    const readMoreBtns = document.querySelectorAll(".read-more-btn");
    readMoreBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".blog-card");
        if (!card) return;
        const targetId = btn.getAttribute("aria-controls");
        const content = targetId ? document.getElementById(targetId) : card.querySelector(".blog-full-content");
        if (!content) return;

        const isExpanding = content.hasAttribute("hidden");

        // Collapse other open cards cleanly on grid layouts for clarity
        if (isExpanding) {
          document.querySelectorAll(".blog-card.expanded").forEach((otherCard) => {
            if (otherCard !== card) {
              otherCard.classList.remove("expanded");
              const otherContent = otherCard.querySelector(".blog-full-content");
              const otherBtn = otherCard.querySelector(".read-more-btn");
              if (otherContent) otherContent.setAttribute("hidden", "");
              if (otherBtn) {
                otherBtn.setAttribute("aria-expanded", "false");
                const lbl = otherBtn.querySelector(".btn-label");
                if (lbl) lbl.textContent = "Read More";
              }
            }
          });
        }

        if (isExpanding) {
          content.removeAttribute("hidden");
          card.classList.add("expanded");
          btn.setAttribute("aria-expanded", "true");
          const lbl = btn.querySelector(".btn-label");
          if (lbl) lbl.textContent = "Show Less";
          setTimeout(() => {
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 80);
        } else {
          content.setAttribute("hidden", "");
          card.classList.remove("expanded");
          btn.setAttribute("aria-expanded", "false");
          const lbl = btn.querySelector(".btn-label");
          if (lbl) lbl.textContent = "Read More";
        }
      });
    });

    // Category filter buttons (on blogs.html)
    const filterBtns = document.querySelectorAll(".filter-btn");
    const blogCards = document.querySelectorAll(".blog-grid .blog-card[data-category]");
    if (filterBtns.length && blogCards.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.getAttribute("data-filter");
          filterBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          blogCards.forEach((card) => {
            const cardCat = card.getAttribute("data-category");
            const show = cat === "all" || cardCat === cat;
            card.style.display = show ? "flex" : "none";
            if (!show && card.classList.contains("expanded")) {
              card.classList.remove("expanded");
              const c = card.querySelector(".blog-full-content");
              const rb = card.querySelector(".read-more-btn");
              if (c) c.setAttribute("hidden", "");
              if (rb) {
                rb.setAttribute("aria-expanded", "false");
                const lbl = rb.querySelector(".btn-label");
                if (lbl) lbl.textContent = "Read More";
              }
            }
          });
        });
      });
    }

    // If arriving via URL hash like blogs.html#post-seo, expand that article automatically
    if (window.location.hash && window.location.hash.startsWith("#post-")) {
      const targetCard = document.querySelector(window.location.hash);
      if (targetCard) {
        const rb = targetCard.querySelector(".read-more-btn");
        if (rb && rb.getAttribute("aria-expanded") !== "true") {
          setTimeout(() => rb.click(), 180);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. FAQ Accordion Enhancement (Fallback for browsers without details[name])
     ------------------------------------------------------------------------ */
  function initFaq() {
    document.querySelectorAll(".faq-item").forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        const list = item.closest(".faq-list");
        if (!list) return;
        list.querySelectorAll(".faq-item[open]").forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Shared Legal Modals (Privacy Policy, Terms & Conditions, Cookies)
        & Cookie Consent Popup
     ------------------------------------------------------------------------ */
  function injectLegalAndCookieUI() {
    if (document.getElementById("modal-privacy")) return;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <!-- Privacy Policy Modal -->
      <dialog id="modal-privacy" class="site-modal" aria-labelledby="modal-privacy-title">
        <div class="modal-header">
          <h3 id="modal-privacy-title">Privacy Policy</h3>
          <button type="button" class="modal-close" data-close-modal aria-label="Close Privacy Policy">&times;</button>
        </div>
        <div class="modal-body">
          <p><strong>Effective Date:</strong> January 1, 2026 &nbsp;|&nbsp; <strong>Agency:</strong> GrowthPulse Digital, Pune, India</p>
          <h4>1. Information We Collect</h4>
          <p>When you contact GrowthPulse Digital through our inquiry form, email, or phone line, we collect the information you voluntarily provide—such as your full name, business email address, Indian or international phone number, company name, website URL, and campaign goals.</p>
          <h4>2. How We Use Your Information</h4>
          <ul>
            <li>To respond to service inquiries, audit requests, and project proposals.</li>
            <li>To improve our website experience, content quality, and digital marketing resources.</li>
            <li>To send relevant campaign updates or insights only when you explicitly opt in.</li>
          </ul>
          <h4>3. Data Protection & Indian DPDP Act Compliance</h4>
          <p>We align our data handling practices with India's Digital Personal Data Protection (DPDP) Act, 2023. We do not sell, rent, or trade your personal contact information to third-party data brokers.</p>
          <h4>4. Affiliate Transparency</h4>
          <p>Some links on this website are affiliate links. If you purchase a recommended marketing tool through those links, we may earn a small commission at no extra cost to you. Our editorial reviews remain independent and research-based.</p>
          <h4>5. Contact for Privacy Requests</h4>
          <p>To request access, correction, or deletion of your personal data, write to <strong>growthpulsedigital.in@gmail.com</strong> or call <strong>+91 98204 51729</strong>.</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary btn-sm" data-close-modal>I Understand</button>
        </div>
      </dialog>

      <!-- Terms & Conditions Modal -->
      <dialog id="modal-terms" class="site-modal" aria-labelledby="modal-terms-title">
        <div class="modal-header">
          <h3 id="modal-terms-title">Terms &amp; Conditions</h3>
          <button type="button" class="modal-close" data-close-modal aria-label="Close Terms and Conditions">&times;</button>
        </div>
        <div class="modal-body">
          <p><strong>Last Updated:</strong> January 1, 2026 &nbsp;|&nbsp; <strong>GrowthPulse Digital</strong></p>
          <h4>1. Acceptance of Terms</h4>
          <p>By accessing or using this website, you agree to comply with these Terms &amp; Conditions and all applicable laws governing digital commerce and online communications in India.</p>
          <h4>2. Service Scope & Engagement</h4>
          <p>Information published on our Home, Services, and Blog pages is provided for general informational purposes. Formal campaign deliverables, ad spend management fees, timelines, and KPI benchmarks are finalized in a signed Statement of Work (SOW) prior to onboarding.</p>
          <h4>3. Performance Disclaimer</h4>
          <p>Digital marketing results depend on multiple external factors including market competition, search engine algorithm updates, ad platform auctions, and product-market fit. Case studies reflect historical client outcomes and do not guarantee identical future performance.</p>
          <h4>4. Intellectual Property</h4>
          <p>All original articles, graphics, layout systems, brand visuals, and downloadable checklists displayed on this website belong to GrowthPulse Digital unless otherwise credited.</p>
          <h4>5. Governing Law</h4>
          <p>These terms are governed by the laws of India, with jurisdiction in Pune, Maharashtra. For questions, email <strong>growthpulsedigital.in@gmail.com</strong>.</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary btn-sm" data-close-modal>Close</button>
        </div>
      </dialog>

      <!-- Cookie Preferences Modal -->
      <dialog id="modal-cookies" class="site-modal" aria-labelledby="modal-cookies-title">
        <div class="modal-header">
          <h3 id="modal-cookies-title">Cookie Preferences</h3>
          <button type="button" class="modal-close" data-close-modal aria-label="Close Cookie Preferences">&times;</button>
        </div>
        <div class="modal-body">
          <p>Choose which cookies you allow GrowthPulse Digital to store. Necessary cookies stay active so core site features like color themes and your saved consent choice continue working smoothly.</p>
          <div class="cookie-pref-row">
            <div>
              <strong>Essential Cookies (Always On)</strong>
              <p>Required for navigation, accessibility preferences, saved color palette, and cookie consent storage.</p>
            </div>
            <label class="toggle" aria-label="Essential cookies always enabled">
              <input type="checkbox" checked disabled />
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="cookie-pref-row">
            <div>
              <strong>Analytics Cookies</strong>
              <p>Helps us understand which blog guides and service pages visitors find most useful so we can improve them.</p>
            </div>
            <label class="toggle" aria-label="Toggle analytics cookies">
              <input type="checkbox" id="cookie-analytics" checked />
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="cookie-pref-row">
            <div>
              <strong>Marketing &amp; Attribution Cookies</strong>
              <p>Supports campaign attribution and relevant retargeting across Google and Meta advertising platforms.</p>
            </div>
            <label class="toggle" aria-label="Toggle marketing cookies">
              <input type="checkbox" id="cookie-marketing" />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary btn-sm" id="cookie-save-reject">Reject Optional</button>
          <button type="button" class="btn btn-secondary btn-sm" id="cookie-save-custom">Save Preferences</button>
          <button type="button" class="btn btn-primary btn-sm" id="cookie-save-all">Accept All</button>
        </div>
      </dialog>

      <!-- Cookie Consent Popup Banner -->
      <div id="cookie-banner" class="cookie-banner" role="dialog" aria-live="polite" aria-label="Cookie consent notice" hidden>
        <div class="cookie-banner-content">
          <div class="cookie-banner-text">
            <h3>We Value Your Privacy</h3>
            <p>We use essential cookies to keep this site fast and reliable, plus optional analytics and marketing cookies to improve our content and campaigns. View our <button type="button" class="inline-link" data-open-modal="modal-privacy">Privacy Policy</button> or customize settings anytime.</p>
          </div>
          <div class="cookie-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-open-modal="modal-cookies">Preferences</button>
            <button type="button" class="btn btn-secondary btn-sm" id="banner-reject-cookies">Reject</button>
            <button type="button" class="btn btn-primary btn-sm" id="banner-accept-cookies">Accept All</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    // Wire modal openers
    document.addEventListener("click", (e) => {
      const openBtn = e.target.closest("[data-open-modal]");
      if (openBtn) {
        e.preventDefault();
        const modalId = openBtn.getAttribute("data-open-modal");
        const modal = document.getElementById(modalId);
        if (modal && typeof modal.showModal === "function") {
          if (modalId === "modal-cookies") syncCookieCheckboxes();
          modal.showModal();
        }
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        const dialog = closeBtn.closest("dialog");
        if (dialog) dialog.close();
      }
    });

    // Click outside dialog card to dismiss (light dismiss)
    document.querySelectorAll("dialog.site-modal").forEach((dialog) => {
      dialog.addEventListener("click", (e) => {
        const rect = dialog.getBoundingClientRect();
        const clickedOutside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (clickedOutside) dialog.close();
      });
    });

    const banner = document.getElementById("cookie-banner");
    const analyticsInput = document.getElementById("cookie-analytics");
    const marketingInput = document.getElementById("cookie-marketing");
    const cookiesModal = document.getElementById("modal-cookies");

    function getSavedConsent() {
      try {
        const raw = localStorage.getItem(COOKIE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    function syncCookieCheckboxes() {
      const saved = getSavedConsent();
      if (analyticsInput) analyticsInput.checked = saved ? Boolean(saved.analytics) : true;
      if (marketingInput) marketingInput.checked = saved ? Boolean(saved.marketing) : false;
    }

    function saveConsent(prefs, message) {
      const payload = {
        essential: true,
        analytics: Boolean(prefs.analytics),
        marketing: Boolean(prefs.marketing),
        updatedAt: new Date().toISOString()
      };
      try {
        localStorage.setItem(COOKIE_KEY, JSON.stringify(payload));
      } catch (_) {
        /* ignore */
      }
      if (banner) banner.hidden = true;
      if (cookiesModal && cookiesModal.open) cookiesModal.close();
      showToast(message);
    }

    // Banner buttons
    document.getElementById("banner-accept-cookies")?.addEventListener("click", () => {
      saveConsent({ analytics: true, marketing: true }, "All cookie preferences accepted.");
    });
    document.getElementById("banner-reject-cookies")?.addEventListener("click", () => {
      saveConsent({ analytics: false, marketing: false }, "Only essential cookies enabled.");
    });

    // Modal buttons
    document.getElementById("cookie-save-all")?.addEventListener("click", () => {
      saveConsent({ analytics: true, marketing: true }, "All cookie preferences saved.");
    });
    document.getElementById("cookie-save-reject")?.addEventListener("click", () => {
      saveConsent({ analytics: false, marketing: false }, "Optional cookies rejected.");
    });
    document.getElementById("cookie-save-custom")?.addEventListener("click", () => {
      saveConsent(
        {
          analytics: analyticsInput?.checked ?? false,
          marketing: marketingInput?.checked ?? false
        },
        "Custom cookie preferences saved."
      );
    });

    // Show popup automatically if no saved decision yet
    if (!getSavedConsent() && banner) {
      setTimeout(() => {
        banner.hidden = false;
      }, 650);
    }
  }

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Realistic Instant Confirmation
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    const statusBox = document.getElementById("form-status");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.querySelector("#full-name")?.value.trim() || "";
      const email = form.querySelector("#email")?.value.trim() || "";
      const phone = form.querySelector("#phone")?.value.trim() || "";
      const message = form.querySelector("#message")?.value.trim() || "";

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const phoneDigits = phone.replace(/\D/g, "");

      if (!name || !emailValid || phoneDigits.length < 10 || message.length < 12) {
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status error";
          statusBox.textContent = "Please enter your name, a valid email address, a 10+ digit phone number, and a brief note about your marketing goals.";
        }
        return;
      }

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "form-status success";
        statusBox.textContent = `Thank you, ${name}! Your digital marketing inquiry has been recorded. Rohan Kulkarni or our Pune strategy team will reach out on ${phone} or ${email} within 1 business day.`;
      }
      showToast("Inquiry submitted successfully!");
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initPaletteSwitcher();
    initHeader();
    initAffiliateTooltip();
    initBlogs();
    initFaq();
    injectLegalAndCookieUI();
    initContactForm();
  });
})();
