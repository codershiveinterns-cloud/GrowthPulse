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

  const COOKIE_KEY = "gp_cookie_consent_v1";

  // Clean up any previously saved theme palette attribute
  try {
    localStorage.removeItem("gp_theme_palette");
  } catch (_) {
    /* ignore */
  }
  document.documentElement.removeAttribute("data-palette");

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
     2. Sticky Header Scroll State & Mobile Navigation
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
     7. Cookie Consent Popup & Dedicated Cookies Page Preferences
     ------------------------------------------------------------------------ */
  function getSavedConsent() {
    try {
      const raw = localStorage.getItem(COOKIE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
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
    const banner = document.getElementById("cookie-banner");
    if (banner) banner.hidden = true;
    updateCookiesPageStatus(payload);
    showToast(message);
  }

  function updateCookiesPageStatus(saved) {
    const statusPill = document.getElementById("page-cookie-status");
    const analyticsInput = document.getElementById("page-cookie-analytics");
    const marketingInput = document.getElementById("page-cookie-marketing");
    if (!statusPill && !analyticsInput && !marketingInput) return;

    if (analyticsInput) analyticsInput.checked = saved ? Boolean(saved.analytics) : true;
    if (marketingInput) marketingInput.checked = saved ? Boolean(saved.marketing) : false;

    if (statusPill) {
      if (!saved) {
        statusPill.textContent = "Current setting: Not saved yet (choose below)";
      } else {
        const parts = ["Essential"];
        if (saved.analytics) parts.push("Analytics");
        if (saved.marketing) parts.push("Marketing");
        statusPill.textContent = `Current setting: ${parts.join(", ")} enabled`;
      }
    }
  }

  function initCookiesUI() {
    // Dedicated cookies.html controls
    const pageAnalytics = document.getElementById("page-cookie-analytics");
    const pageMarketing = document.getElementById("page-cookie-marketing");
    if (pageAnalytics || pageMarketing || document.getElementById("page-cookie-status")) {
      updateCookiesPageStatus(getSavedConsent());

      document.getElementById("page-cookie-accept-all")?.addEventListener("click", () => {
        saveConsent({ analytics: true, marketing: true }, "All cookie preferences accepted.");
      });
      document.getElementById("page-cookie-reject")?.addEventListener("click", () => {
        saveConsent({ analytics: false, marketing: false }, "Only essential cookies enabled.");
      });
      document.getElementById("page-cookie-save")?.addEventListener("click", () => {
        saveConsent(
          {
            analytics: pageAnalytics?.checked ?? false,
            marketing: pageMarketing?.checked ?? false
          },
          "Cookie preferences saved."
        );
      });
    }

    // Cookie Consent Popup Banner (links directly to privacy-policy.html & cookies.html)
    if (document.getElementById("cookie-banner")) return;
    if (getSavedConsent()) return;

    const banner = document.createElement("div");
    banner.id = "cookie-banner";
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", "Cookie consent notice");
    banner.hidden = true;
    banner.innerHTML = `
      <div class="cookie-banner-content">
        <div class="cookie-banner-text">
          <h3>We Value Your Privacy</h3>
          <p>We use essential cookies to keep this site fast and reliable, plus optional analytics and marketing cookies to improve our content and campaigns. View our <a href="privacy-policy.html" class="inline-link" style="color:var(--primary); font-weight:600; text-decoration:underline;">Privacy Policy</a> or customize settings anytime.</p>
        </div>
        <div class="cookie-actions">
          <a href="cookies.html" class="btn btn-secondary btn-sm">Preferences</a>
          <button type="button" class="btn btn-secondary btn-sm" id="banner-reject-cookies">Reject</button>
          <button type="button" class="btn btn-primary btn-sm" id="banner-accept-cookies">Accept All</button>
        </div>
      </div>
    `;
    document.body.appendChild(banner);

    document.getElementById("banner-accept-cookies")?.addEventListener("click", () => {
      saveConsent({ analytics: true, marketing: true }, "All cookie preferences accepted.");
    });
    document.getElementById("banner-reject-cookies")?.addEventListener("click", () => {
      saveConsent({ analytics: false, marketing: false }, "Only essential cookies enabled.");
    });

    setTimeout(() => {
      if (!getSavedConsent()) banner.hidden = false;
    }, 650);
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
    initHeader();
    initAffiliateTooltip();
    initBlogs();
    initFaq();
    initCookiesUI();
    initContactForm();
  });
})();
