/**
 * WILDROOTS RESCUE CENTER - MASTER JAVASCRIPT
 * Pure Vanilla JavaScript & GSAP Animations
 * ThemeForest / TemplateMonster Standard
 */

(function () {
  'use strict';

  // --- 1. THEME MANAGEMENT (Light / Dark Mode with localStorage) ---
  const THEME_STORAGE_KEY = 'wildroots_theme_preference';

  function getPreferredTheme() {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme) {
      return storedTheme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    // Update toggle buttons aria-label and icon states
    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
      btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
      btn.setAttribute('title', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    });
  }

  // Apply immediately on load to prevent flash
  applyTheme(getPreferredTheme());

  // Listen for OS theme changes if user hasn't explicitly set a preference
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!localStorage.getItem(THEME_STORAGE_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  // --- 1.2 RTL LAYOUT MANAGEMENT (Full Arabic / Hebrew Support) ---
  const RTL_STORAGE_KEY = 'wildroots_rtl_preference';

  function getPreferredDirection() {
    return localStorage.getItem(RTL_STORAGE_KEY) || 'ltr';
  }

  function applyDirection(dir) {
    const isRtl = dir === 'rtl';
    document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', isRtl ? 'ar' : 'en');
    localStorage.setItem(RTL_STORAGE_KEY, isRtl ? 'rtl' : 'ltr');

    // Update Bootstrap stylesheet dynamically if element is present
    const bootstrapCss = document.getElementById('wr-bootstrap-css');
    if (bootstrapCss) {
      const currentHref = bootstrapCss.getAttribute('href') || '';
      const prefix = currentHref.includes('../') ? '../assets/css/' : 'assets/css/';
      bootstrapCss.setAttribute('href', prefix + (isRtl ? 'bootstrap.rtl.min.css' : 'bootstrap.min.css'));
    }

    // Update RTL toggle buttons state
    const rtlBtns = document.querySelectorAll('.rtl-toggle-btn');
    rtlBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', isRtl ? 'true' : 'false');
      btn.setAttribute('title', isRtl ? 'Switch to Left-to-Right (LTR) layout' : 'Switch to Right-to-Left (RTL) layout');
      if (isRtl) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
      btn.textContent = 'RTL';
    });
  }

  // Apply direction immediately to prevent layout shift
  applyDirection(getPreferredDirection());

  document.addEventListener('DOMContentLoaded', () => {
    // Theme toggle button clicks
    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
      });
    });

    // RTL toggle button clicks
    const rtlBtns = document.querySelectorAll('.rtl-toggle-btn');
    rtlBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const currentDir = document.documentElement.getAttribute('dir') || 'ltr';
        const newDir = currentDir === 'rtl' ? 'ltr' : 'rtl';
        applyDirection(newDir);
      });
    });


    // --- 2. STICKY HEADER & SCROLL BEHAVIOR ---
    const siteHeader = document.querySelector('.site-header');
    const backToTopBtn = document.querySelector('.back-to-top');

    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY || document.documentElement.scrollTop;

      if (siteHeader) {
        if (scrollPos > 30) {
          siteHeader.classList.add('scrolled');
        } else {
          siteHeader.classList.remove('scrolled');
        }
      }

      if (backToTopBtn) {
        if (scrollPos > 350) {
          backToTopBtn.classList.add('show');
        } else {
          backToTopBtn.classList.remove('show');
        }
      }
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // --- 3. ACTIVE NAV HIGHLIGHTER ---
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const allNavElements = document.querySelectorAll('.navbar-nav .nav-link, .dropdown-item, .offcanvas-nav .nav-link, .offcanvas-nav a');
    
    allNavElements.forEach(link => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      
      const isMatch = (href === currentPath) || 
                      (currentPath === '' && href === 'index.html') ||
                      (currentPath === 'index.html' && href === 'index.html') ||
                      (currentPath === 'home-2.html' && href === 'home-2.html');
      
      if (isMatch) {
        link.classList.add('active');
        
        // If inside desktop dropdown, highlight parent dropdown toggle
        const dropdownParent = link.closest('.dropdown');
        if (dropdownParent) {
          const toggle = dropdownParent.querySelector('.dropdown-toggle');
          if (toggle) toggle.classList.add('active');
        }
        
        // If inside offcanvas accordion, highlight parent accordion button
        const accordionItem = link.closest('.accordion-item');
        if (accordionItem) {
          const accButton = accordionItem.querySelector('.accordion-button');
          if (accButton) accButton.classList.add('active');
        }
      }
    });

    // Close offcanvas menu on ESC key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const openOffcanvas = document.querySelector('.offcanvas.show');
        if (openOffcanvas && window.bootstrap && window.bootstrap.Offcanvas) {
          const bsOffcanvas = window.bootstrap.Offcanvas.getInstance(openOffcanvas);
          if (bsOffcanvas) bsOffcanvas.hide();
        }
        closeLightbox();
      }
    });

    // --- 4. DONATION CALCULATOR & INTERACTION ---
    initDonationComponents();

    // --- 5. EMERGENCY FORM VALIDATION & PHOTO PREVIEW ---
    initEmergencyForm();

    // --- 6. GENERAL FORM VALIDATIONS (Contact, Volunteer) ---
    initGeneralForms();

    // --- 7. FILTER CONTROLS (Stories & Species) ---
    initFilters();

    // --- 8. LIGHTBOX GALLERY ---
    initLightbox();

    // --- 9. COUNTDOWN TIMER (Coming Soon) ---
    initCountdownTimer();

    // --- 10. GSAP MICRO-ANIMATIONS & STAT COUNTERS ---
    initAnimations();
  });

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  // --- Donation Interactive Calculator ---
  function initDonationComponents() {
    const donationBoxes = document.querySelectorAll('.donation-box');
    donationBoxes.forEach(box => {
      let isMonthly = false;
      let selectedAmount = 50;

      const freqBtns = box.querySelectorAll('.frequency-btn');
      const amountBtns = box.querySelectorAll('.amount-btn');
      const customInput = box.querySelector('.custom-amount-input');
      const impactDesc = box.querySelector('.donation-impact-text');
      const submitBtn = box.querySelector('.btn-donate-submit');
      const summaryAmount = box.querySelector('.donation-summary-amount');

      const impactDescriptions = {
        25: 'Provides 3 days of specialized warming fluids, critical formula, and sanitized bedding for vulnerable orphaned small mammals.',
        50: 'Provides two weeks of species-appropriate fresh nutrition and therapeutic supplements for a recovering raptor or waterfowl.',
        100: 'Funds full veterinary intake triage, diagnostic digital radiography, stabilization medication, and wound care.',
        250: 'Maintains conditioning flight aviary enrichment, natural predator-aversion training, and pre-release telemetry banding.',
      };

      function updateImpact(amount) {
        if (!impactDesc) return;
        if (impactDescriptions[amount]) {
          impactDesc.textContent = impactDescriptions[amount] + (isMonthly ? ' (Supported each month)' : '');
        } else {
          impactDesc.textContent = `Your contribution of $${amount}${isMonthly ? '/month' : ''} directly supports critical animal rescue, individualized veterinary rehabilitation, and peaceful return to the wild.`;
        }
        if (summaryAmount) {
          summaryAmount.textContent = `$${amount} ${isMonthly ? '/ Month' : 'One-Time'}`;
        }
      }

      freqBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          freqBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          isMonthly = btn.dataset.freq === 'monthly';
          updateImpact(selectedAmount);
        });
      });

      amountBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          amountBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          selectedAmount = parseInt(btn.dataset.amount, 10);
          if (customInput) customInput.value = '';
          updateImpact(selectedAmount);
        });
      });

      if (customInput) {
        customInput.addEventListener('input', e => {
          const val = parseInt(e.target.value, 10);
          if (val && val > 0) {
            amountBtns.forEach(b => b.classList.remove('active'));
            selectedAmount = val;
            updateImpact(selectedAmount);
          }
        });
      }

      if (submitBtn) {
        submitBtn.addEventListener('click', e => {
          e.preventDefault();
          showNotificationModal(
            'Donation Demo Notice',
            `Thank you for testing the Wildroots donation interface! This is a demonstration template ($${selectedAmount} ${isMonthly ? '/month' : 'one-time'}). In production, this integrates with a certified secure payment processor (Stripe, PayPal, or donor gateway). No real transactions are processed here.`
          );
        });
      }

      // Initial impact update
      updateImpact(selectedAmount);
    });
  }

  // --- Wildlife Emergency Form ---
  function initEmergencyForm() {
    const emergencyForm = document.getElementById('wildlifeEmergencyForm');
    if (!emergencyForm) return;

    const fileInput = emergencyForm.querySelector('#emergencyPhotoUpload');
    const uploadZone = emergencyForm.querySelector('.file-upload-zone');
    const previewContainer = emergencyForm.querySelector('#photoPreviewContainer');

    // Drag and drop for photo upload
    if (uploadZone && fileInput) {
      ['dragenter', 'dragover'].forEach(eventName => {
        uploadZone.addEventListener(eventName, e => {
          e.preventDefault();
          e.stopPropagation();
          uploadZone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(eventName => {
        uploadZone.addEventListener(eventName, e => {
          e.preventDefault();
          e.stopPropagation();
          uploadZone.classList.remove('dragover');
        });
      });

      uploadZone.addEventListener('drop', e => {
        const files = e.dataTransfer.files;
        if (files && files[0]) {
          fileInput.files = files;
          renderPhotoPreview(files[0]);
        }
      });

      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          renderPhotoPreview(fileInput.files[0]);
        }
      });
    }

    function renderPhotoPreview(file) {
      if (!previewContainer) return;
      if (!file.type.startsWith('image/')) {
        previewContainer.innerHTML = '<p class="text-danger small mt-2">Please upload a valid image file (JPG, PNG, WebP).</p>';
        return;
      }
      const reader = new FileReader();
      reader.onload = e => {
        previewContainer.innerHTML = `
          <div class="d-flex align-items-center gap-3 p-2 border rounded mt-2">
            <img src="${e.target.result}" alt="Uploaded Wildlife Photo" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;">
            <div class="flex-grow-1 text-truncate">
              <span class="small fw-semibold d-block text-truncate">${file.name}</span>
              <span class="text-muted small">${(file.size / 1024).toFixed(1)} KB</span>
            </div>
            <button type="button" class="btn btn-sm btn-outline-danger" id="removeUploadBtn" aria-label="Remove photo">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        `;
        const removeBtn = previewContainer.querySelector('#removeUploadBtn');
        if (removeBtn) {
          removeBtn.addEventListener('click', () => {
            fileInput.value = '';
            previewContainer.innerHTML = '';
          });
        }
      };
      reader.readAsDataURL(file);
    }

    emergencyForm.addEventListener('submit', e => {
      e.preventDefault();

      // Check form validity
      if (!emergencyForm.checkValidity()) {
        e.stopPropagation();
        emergencyForm.classList.add('was-validated');
        return;
      }

      const reporterName = emergencyForm.querySelector('#reporterName')?.value || 'Friend of Wildlife';
      const location = emergencyForm.querySelector('#emergencyLocation')?.value || 'Specified area';
      const wildlifeType = emergencyForm.querySelector('input[name="wildlifeType"]:checked')?.value || 'Wildlife';
      const condition = emergencyForm.querySelector('input[name="wildlifeCondition"]:checked')?.value || 'Uncertain';

      showNotificationModal(
        'Intake Ticket Logged (Demo Submission)',
        `Emergency intake ticket created for ${reporterName} regarding a ${condition.toLowerCase()} ${wildlifeType.toLowerCase()} at ${location}.<br><br>
        <div class="alert alert-warning small mb-0">
          <strong>Important Safety Notice:</strong> This is a front-end template demo and does NOT contact emergency services. In an actual wildlife emergency, keep animals warm, dark, and quiet, do NOT offer food or water, and contact your local licensed wildlife rehabilitator or government wildlife authority immediately.
        </div>`
      );

      emergencyForm.reset();
      emergencyForm.classList.remove('was-validated');
      if (previewContainer) previewContainer.innerHTML = '';
    });
  }

  // --- General Form Validation ---
  function initGeneralForms() {
    const forms = document.querySelectorAll('.needs-validation:not(#wildlifeEmergencyForm)');
    forms.forEach(form => {
      form.addEventListener('submit', e => {
        if (!form.checkValidity()) {
          e.preventDefault();
          e.stopPropagation();
        } else {
          e.preventDefault();
          showNotificationModal(
            'Form Submitted (Demo)',
            'Thank you! Your information has been received in this demonstration template. In a live deployment, this communicates with your backend or email service.'
          );
          form.reset();
          form.classList.remove('was-validated');
          return;
        }
        form.classList.add('was-validated');
      });
    });
  }

  // --- Category Filtering (Stories & Species) ---
  function initFilters() {
    // Stories filter
    const storyFilterBtns = document.querySelectorAll('.story-filter-btn');
    const storyCards = document.querySelectorAll('.story-grid-item');

    if (storyFilterBtns.length > 0 && storyCards.length > 0) {
      storyFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          storyFilterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.filter;

          storyCards.forEach(card => {
            const category = card.dataset.category;
            if (filter === 'all' || category === filter) {
              card.style.display = '';
              card.classList.add('fade-in');
            } else {
              card.style.display = 'none';
              card.classList.remove('fade-in');
            }
          });
        });
      });
    }

    // Species filter
    const speciesFilterBtns = document.querySelectorAll('.species-filter-btn');
    const speciesCards = document.querySelectorAll('.species-grid-item');

    if (speciesFilterBtns.length > 0 && speciesCards.length > 0) {
      speciesFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          speciesFilterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.filter;

          speciesCards.forEach(card => {
            const category = card.dataset.category;
            if (filter === 'all' || category === filter) {
              card.style.display = '';
            } else {
              card.style.display = 'none';
            }
          });
        });
      });
    }
  }

  // --- Lightbox Gallery ---
  let activeLightbox = null;
  function initLightbox() {
    const triggers = document.querySelectorAll('[data-wr-lightbox]');
    if (triggers.length === 0) return;

    // Create lightbox DOM element once
    let lb = document.querySelector('.wr-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'wr-lightbox';
      lb.innerHTML = `
        <button type="button" class="wr-lightbox-close" aria-label="Close Lightbox">&times;</button>
        <img src="" alt="Wildlife Lightbox Image">
      `;
      document.body.appendChild(lb);

      lb.querySelector('.wr-lightbox-close').addEventListener('click', closeLightbox);
      lb.addEventListener('click', e => {
        if (e.target === lb) closeLightbox();
      });
    }
    activeLightbox = lb;

    triggers.forEach(trigger => {
      trigger.style.cursor = 'pointer';
      trigger.addEventListener('click', e => {
        e.preventDefault();
        const src = trigger.getAttribute('data-wr-lightbox') || trigger.getAttribute('src');
        const img = activeLightbox.querySelector('img');
        if (src && img) {
          img.src = src;
          activeLightbox.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });
  }

  function closeLightbox() {
    if (activeLightbox && activeLightbox.classList.contains('active')) {
      activeLightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // --- Countdown Timer (Coming Soon page) ---
  function initCountdownTimer() {
    const timerContainer = document.getElementById('comingSoonTimer');
    if (!timerContainer) return;

    // Set target date 60 days from now
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 45);

    function update() {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        timerContainer.innerHTML = '<h4 class="text-center">The Next Chapter Has Begun</h4>';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const dEl = document.getElementById('cdDays');
      const hEl = document.getElementById('cdHours');
      const mEl = document.getElementById('cdMinutes');
      const sEl = document.getElementById('cdSeconds');

      if (dEl) dEl.textContent = String(days).padStart(2, '0');
      if (hEl) hEl.textContent = String(hours).padStart(2, '0');
      if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
      if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  // --- GSAP Subtle Animations & Stat Counter ---
  function initAnimations() {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Stat counters with IntersectionObserver
    const statCounters = document.querySelectorAll('.stat-number[data-count]');
    if (statCounters.length > 0) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const el = entry.target;
              const targetNum = parseInt(el.getAttribute('data-count'), 10);
              const suffix = el.getAttribute('data-suffix') || '';
              animateNumber(el, targetNum, suffix, prefersReducedMotion ? 0 : 1800);
              obs.unobserve(el);
            }
          });
        },
        { threshold: 0.2 }
      );
      statCounters.forEach(c => observer.observe(c));
    }

    // GSAP animations
    if (window.gsap && !prefersReducedMotion) {
      // Fade in hero headline and lead
      gsap.from('.hero-section h1, .hero-split h1', {
        duration: 0.9,
        y: 24,
        opacity: 0,
        ease: 'power2.out',
        stagger: 0.15,
      });

      gsap.from('.hero-media-wrap, .hero-split-image', {
        duration: 1.1,
        scale: 0.96,
        opacity: 0,
        ease: 'power2.out',
        delay: 0.2,
      });
    }
  }

  function animateNumber(element, target, suffix, duration) {
    if (duration === 0) {
      element.textContent = target.toLocaleString() + suffix;
      return;
    }
    const startTime = performance.now();
    function tick(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(ease * target);
      element.textContent = current.toLocaleString() + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        element.textContent = target.toLocaleString() + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  // --- Dynamic Demo Notification Modal ---
  function showNotificationModal(title, message) {
    let modalEl = document.getElementById('wrDynamicModal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.className = 'modal fade';
      modalEl.id = 'wrDynamicModal';
      modalEl.tabIndex = -1;
      modalEl.setAttribute('aria-hidden', 'true');
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content" style="border-radius: var(--wr-radius-lg); background-color: var(--wr-bg-card); border: 1px solid var(--wr-border);">
            <div class="modal-header" style="border-bottom: 1px solid var(--wr-border);">
              <h5 class="modal-title font-heading" id="wrDynamicModalTitle">Notice</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="wrDynamicModalBody" style="color: var(--wr-text-primary);">
              Message goes here.
            </div>
            <div class="modal-footer" style="border-top: 1px solid var(--wr-border);">
              <button type="button" class="btn btn-wr-primary" data-bs-dismiss="modal">Understood</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);
    }

    document.getElementById('wrDynamicModalTitle').innerHTML = title;
    document.getElementById('wrDynamicModalBody').innerHTML = message;

    if (window.bootstrap && window.bootstrap.Modal) {
      const modal = new window.bootstrap.Modal(modalEl);
      modal.show();
    } else {
      alert(title + '\n\n' + message.replace(/<[^>]*>?/gm, ''));
    }
  }
})();
