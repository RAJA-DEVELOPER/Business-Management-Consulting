/**
 * BizPilot — Business & Management Consulting
 * Core UI Engine: Theme/RTL Controls, Navigation, Tabs, Filters, Validation & Charts
 */
(function () {
  'use strict';

  const STORAGE_THEME = 'bizpilot-theme';
  const STORAGE_DIR = 'bizpilot-dir';

  /* ==========================================================================
     1. THEME (LIGHT / DARK) & DIRECTION (LTR / RTL) MANAGEMENT
     ========================================================================== */
  function getSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_THEME) || 'light';
    } catch {
      return 'light';
    }
  }

  function getSavedDir() {
    try {
      return localStorage.getItem(STORAGE_DIR) || 'ltr';
    } catch {
      return 'ltr';
    }
  }

  function applyTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    const root = document.documentElement;
    root.setAttribute('data-theme', normalized);
    if (normalized === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      localStorage.setItem(STORAGE_THEME, normalized);
    } catch {
      // ignore storage restriction
    }

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', normalized === 'dark' ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        normalized === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
      const sunIcon = btn.querySelector('[data-icon-sun]');
      const moonIcon = btn.querySelector('[data-icon-moon]');
      if (sunIcon && moonIcon) {
        sunIcon.classList.toggle('hidden', normalized !== 'dark');
        moonIcon.classList.toggle('hidden', normalized === 'dark');
      }
    });
  }

  function applyDir(dir) {
    const normalized = dir === 'rtl' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', normalized);
    try {
      localStorage.setItem(STORAGE_DIR, normalized);
    } catch {
      // ignore storage restriction
    }

    document.querySelectorAll('[data-dir-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', normalized === 'rtl' ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        normalized === 'rtl' ? 'Switch layout to Left-to-Right' : 'Switch layout to Right-to-Left'
      );
      const label = btn.querySelector('[data-dir-label]');
      if (label) {
        label.textContent = normalized.toUpperCase();
      }
    });
  }

  function initPreferences() {
    applyTheme(getSavedTheme());
    applyDir(getSavedDir());

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    });

    document.querySelectorAll('[data-dir-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('dir');
        applyDir(current === 'rtl' ? 'ltr' : 'rtl');
      });
    });
  }

  /* ==========================================================================
     2. STICKY NAVBAR, DESKTOP DROPDOWNS & MOBILE NAVIGATION DRAWER
     ========================================================================== */
  function initNavigation() {
    const header = document.querySelector('[data-site-header]');
    if (header) {
      const updateHeaderScroll = () => {
        if (window.scrollY > 20) {
          header.classList.add('shadow-corporate', 'bg-white/95', 'dark:bg-navy-950/95');
          header.classList.remove('bg-white/85', 'dark:bg-navy-950/85');
        } else {
          header.classList.remove('shadow-corporate', 'bg-white/95', 'dark:bg-navy-950/95');
          header.classList.add('bg-white/85', 'dark:bg-navy-950/85');
        }
      };
      updateHeaderScroll();
      window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    }

    // Mobile drawer
    const openBtn = document.querySelector('[data-mobile-open]');
    const closeBtns = document.querySelectorAll('[data-mobile-close]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    const backdrop = document.querySelector('[data-mobile-backdrop]');

    function setDrawerOpen(isOpen) {
      if (!drawer || !backdrop) return;
      drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      backdrop.classList.toggle('hidden', !isOpen);
      drawer.classList.toggle('hidden', !isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (openBtn) {
        openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
      if (isOpen) {
        const firstFocusable = drawer.querySelector('a, button');
        if (firstFocusable) firstFocusable.focus();
      } else if (openBtn) {
        openBtn.focus();
      }
    }

    if (openBtn && drawer) {
      openBtn.addEventListener('click', () => setDrawerOpen(true));
      closeBtns.forEach((btn) => btn.addEventListener('click', () => setDrawerOpen(false)));
      if (backdrop) backdrop.addEventListener('click', () => setDrawerOpen(false));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.getAttribute('aria-hidden') === 'false') {
          setDrawerOpen(false);
        }
      });
    }

    // Highlight active nav links cleanly
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const targetFile = href.split('#')[0].split('?')[0] || 'index.html';
      if (targetFile === currentPath) {
        link.classList.add('text-gold-600', 'dark:text-gold-400', 'font-semibold');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ==========================================================================
     3. SMOOTH SCROLL REVEAL WITH ZERO-STUCK FALLBACK
     ========================================================================== */
  function initScrollReveal() {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const vh = window.innerHeight || 800;
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92) {
        el.classList.add('is-visible');
      }
    });

    document.documentElement.classList.add('js-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        observer.observe(el);
      }
    });
  }

  /* ==========================================================================
     4. GENERIC TAB GROUPS (HOME 1 SOLUTIONS, HOME 2 HORIZONS, STAGES)
     ========================================================================== */
  function initTabs() {
    document.querySelectorAll('[data-tab-group]').forEach((group) => {
      const buttons = group.querySelectorAll('[data-tab-btn]');
      const panels = group.querySelectorAll('[data-tab-panel]');

      function activateTab(targetId) {
        buttons.forEach((btn) => {
          const isMatch = btn.getAttribute('data-tab-btn') === targetId;
          btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
          btn.classList.toggle('bg-navy-900', isMatch);
          btn.classList.toggle('text-white', isMatch);
          btn.classList.toggle('border-navy-900', isMatch);
          btn.classList.toggle('dark:bg-gold-500', isMatch);
          btn.classList.toggle('dark:text-navy-950', isMatch);
          btn.classList.toggle('dark:border-gold-500', isMatch);

          btn.classList.toggle('bg-white', !isMatch);
          btn.classList.toggle('text-navy-900', !isMatch);
          btn.classList.toggle('border-coolgrey-200', !isMatch);
          btn.classList.toggle('dark:bg-navy-800', !isMatch);
          btn.classList.toggle('dark:text-coolgrey-200', !isMatch);
          btn.classList.toggle('dark:border-navy-700', !isMatch);
        });

        panels.forEach((panel) => {
          const isMatch = panel.getAttribute('data-tab-panel') === targetId;
          panel.classList.toggle('hidden', !isMatch);
        });
      }

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          activateTab(btn.getAttribute('data-tab-btn'));
        });
      });
    });
  }

  /* ==========================================================================
     5. HOME 1 TESTIMONIAL SWITCHER & INLINE SCOPE ROUTER
     ========================================================================== */
  function initHomeInteractive() {
    const quoteBtns = document.querySelectorAll('[data-quote-btn]');
    const quotePanels = document.querySelectorAll('[data-quote-panel]');
    if (quoteBtns.length && quotePanels.length) {
      quoteBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-quote-btn');
          quoteBtns.forEach((b) => {
            const active = b.getAttribute('data-quote-btn') === id;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.classList.toggle('border-gold-500', active);
            b.classList.toggle('bg-navy-800', active);
            b.classList.toggle('border-coolgrey-200', !active);
          });
          quotePanels.forEach((p) => {
            p.classList.toggle('hidden', p.getAttribute('data-quote-panel') !== id);
          });
        });
      });
    }

    // Home 1 Consultation Quick Scope Router -> contact.html?industry=...&practice=...
    const scopeForm = document.querySelector('[data-quick-scope-form]');
    if (scopeForm) {
      scopeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const industry = scopeForm.querySelector('[name="industry"]')?.value || '';
        const practice = scopeForm.querySelector('[name="practice"]')?.value || '';
        const params = new URLSearchParams();
        if (industry) params.set('industry', industry);
        if (practice) params.set('practice', practice);
        const query = params.toString();
        window.location.href = query ? `contact.html?${query}` : 'contact.html';
      });
    }
  }

  /* ==========================================================================
     6. SERVICE DETAILS DYNAMIC PRACTICE LOADER (?practice=...)
     ========================================================================== */
  const PRACTICE_DATA = {
    strategy: {
      badge: 'Core Practice 01 • Corporate & Business Strategy',
      title: 'Business Strategy & Portfolio Architecture',
      summary:
        'Align capital allocation, competitive moat defense, and multi-year strategic roadmaps for boards navigating structural disruption or M&A inflection points.',
      kpi1Val: '+18.4%',
      kpi1Label: 'Median 18-Mo EBITDA Margin Lift',
      kpi2Val: '3.4x',
      kpi2Label: 'Capital Efficiency Multiplier',
      kpi3Val: '12 Weeks',
      kpi3Label: 'Boardroom Strategy Sprint',
      ctaParam: 'Business Strategy',
      triggers: [
        ['Margin Compression', 'Legacy product lines eroding gross profitability faster than cost cuts can compensate.'],
        ['Capital Misallocation', 'Capex spread thinly across low-ROIC divisions instead of high-velocity growth bets.'],
        ['M&A Uncertainty', 'Evaluating bolt-on acquisitions or carve-outs without independent commercial synergy modeling.'],
        ['Board Mandate Shifts', 'New CEO or activist board mandate demanding an actionable 3-year value creation plan.'],
      ],
      timeline: [
        ['Weeks 1–3', 'Competitive & Profit-Pool Audit', 'Granular SKU, segment, and customer cohort contribution mapping against peer quartiles.'],
        ['Weeks 4–6', 'Strategic Options & Scenario Modeling', 'Monte Carlo stress-testing of 3–4 strategic growth paths across macro sensitivity cases.'],
        ['Weeks 7–9', 'Target Portfolio & Operating Blueprint', 'Divestiture/reinvestment sequencing, org design governance, and capital envelope allocation.'],
        ['Weeks 10–12', 'Board Sign-Off & Execution Cockpit', 'Final Investment Committee deck, quarterly OKR cascade, and executive PMO launch.'],
      ],
      chartBars: [
        { label: 'Q1 Baseline', base: 42, target: 46 },
        { label: 'Q2 Reallocation', base: 43, target: 58 },
        { label: 'Q3 Pricing Lift', base: 44, target: 74 },
        { label: 'Q4 Full Run-Rate', base: 45, target: 91 },
      ],
    },
    operations: {
      badge: 'Core Practice 02 • Operations Consulting',
      title: 'Operations Consulting & Supply Chain Resilience',
      summary:
        'Re-architect global manufacturing, procurement, and fulfillment networks to unlock trapped working capital and raise on-time reliability above 98%.',
      kpi1Val: '-26%',
      kpi1Label: 'Cost-to-Serve Reduction',
      kpi2Val: '98.4%',
      kpi2Label: 'On-Time In-Full Delivery',
      kpi3Val: '$42M',
      kpi3Label: 'Avg. Working Capital Released',
      ctaParam: 'Operations Consulting',
      triggers: [
        ['Supply Chain Bottlenecks', 'Single-source dependencies and erratic lead times stalling revenue fulfillment.'],
        ['Working Capital Drag', 'Excess safety stock tying up liquidity while SKU stockouts persist in key regions.'],
        ['Procurement Fragmentation', 'Uncoordinated regional vendor spend leaving double-digit contract consolidation upside untouched.'],
        ['Plant Footprint Imbalance', 'Sub-70% asset utilization across overlapping legacy production and warehouse hubs.'],
      ],
      timeline: [
        ['Weeks 1–3', 'End-to-End Value Stream Mapping', 'Site-level capacity diagnostics, freight lane economics, and supplier lead-time variance audit.'],
        ['Weeks 4–6', 'Network & Inventory Rebalancing', 'Multi-echelon safety stock modeling, dual-sourcing tenders, and plant specialization plan.'],
        ['Weeks 7–9', 'Floor Pilot & S&OP Cadence', 'Deploying weekly Sales & Operations Planning rituals and digital twin exception alerts.'],
        ['Weeks 10–12', 'Supplier Lock-In & P&L Tracking', 'Vendor SLA renegotiation closeout and finance-verified run-rate cost capture.'],
      ],
      chartBars: [
        { label: 'Network Audit', base: 52, target: 58 },
        { label: 'Sourcing Wave', base: 51, target: 70 },
        { label: 'S&OP Rollout', base: 50, target: 83 },
        { label: 'Full Footprint', base: 52, target: 95 },
      ],
    },
    process: {
      badge: 'Core Practice 03 • Process Improvement',
      title: 'Process Improvement & Lean Digital Execution',
      summary:
        'Eliminate cross-functional friction, automate manual bottlenecks, and embed Six Sigma operational cadence across finance, shared services, and core delivery.',
      kpi1Val: '-38%',
      kpi1Label: 'End-to-End Cycle Time Drop',
      kpi2Val: '99.1%',
      kpi2Label: 'First-Pass Quality Yield',
      kpi3Val: '4.1x',
      kpi3Label: 'Annualized Productivity ROI',
      ctaParam: 'Process Improvement',
      triggers: [
        ['Order-to-Cash Delays', 'Manual billing handoffs and approval queues extending DSO beyond industry peers.'],
        ['Shadow Spreadsheet Sprawl', 'Critical operational workflows relying on fragile manual reconciliations across departments.'],
        ['Rising SG&A Ratio', 'Headcount growing linearly with transaction volume rather than scaling via clean workflows.'],
        ['ERP Underutilization', 'Expensive enterprise systems deployed without re-engineering underlying approval pathways.'],
      ],
      timeline: [
        ['Weeks 1–3', 'Process Mining & Bottleneck Telemetry', 'Time-motion audits, handoff failure analysis, and rework cost quantification.'],
        ['Weeks 4–6', 'Zero-Friction Workflow Redesign', 'Eliminating non-value approvals, defining SLA tiers, and automation candidate scoring.'],
        ['Weeks 7–9', 'Lean Cell & Automation Sprint', 'Deploying standardized SOPs, RPA/workflow rules, and frontline supervisor huddles.'],
        ['Weeks 10–12', 'Control Charts & Capability Transfer', 'Certifying internal process owners with live exception dashboards and audit routines.'],
      ],
      chartBars: [
        { label: 'Baseline Yield', base: 48, target: 54 },
        { label: 'Handoff Trim', base: 49, target: 69 },
        { label: 'Automation', base: 48, target: 84 },
        { label: 'Sustained Lean', base: 50, target: 94 },
      ],
    },
    growth: {
      badge: 'Core Practice 04 • Growth Advisory',
      title: 'Growth Advisory, Pricing & Commercial Strategy',
      summary:
        'Accelerate profitable top-line expansion through precision value-based pricing, enterprise GTM segmentation, and disciplined international market entry.',
      kpi1Val: '+24.6%',
      kpi1Label: 'Net Revenue Retention Lift',
      kpi2Val: '+410 bps',
      kpi2Label: 'Realized Price Margin Expansion',
      kpi3Val: '90 Days',
      kpi3Label: 'GTM Commercial Acceleration',
      ctaParam: 'Growth Advisory',
      triggers: [
        ['Discounting Leakage', 'Sales teams giving away 6–12% margin through unstructured exceptions and legacy rate cards.'],
        ['Enterprise Win-Rate Stall', 'Strong mid-market traction failing to translate into multi-year Fortune 1000 contracts.'],
        ['New Market Entry Risk', 'Evaluating geographic or vertical expansion without validated unit economics and partner maps.'],
        ['Product Bundling Complexity', 'Fragmented tier architecture confusing buyers and capping cross-sell wallet share.'],
      ],
      timeline: [
        ['Weeks 1–3', 'Price Waterfall & Win-Loss Forensics', 'Transaction-level pocket-margin mapping and structured buyer willingness-to-pay interviews.'],
        ['Weeks 4–6', 'Packaging & ICP Territory Architecture', 'Redesigning tier value fencing, enterprise quota capacity, and channel incentives.'],
        ['Weeks 7–9', 'Deal-Desk & Playbook Activation', 'Rolling out value calculators, discount guardrails, and executive pursuit coaching.'],
        ['Weeks 10–12', 'Pipeline Velocity & Revenue Governance', 'Tracking realized price uplift and win-rate conversion across priority accounts.'],
      ],
      chartBars: [
        { label: 'Price Audit', base: 45, target: 51 },
        { label: 'Tier Redesign', base: 46, target: 66 },
        { label: 'Deal Desk', base: 47, target: 81 },
        { label: 'Scale GTM', base: 48, target: 93 },
      ],
    },
    management: {
      badge: 'Core Practice 05 • Management Consulting',
      title: 'Management Consulting & Organizational Transformation',
      summary:
        'Build accountable executive operating models, align cross-border leadership teams, and shepherd complex post-merger integrations without cultural drift.',
      kpi1Val: '94%',
      kpi1Label: 'Day-100 Integration Milestones Hit',
      kpi2Val: '+29 pts',
      kpi2Label: 'Leadership Alignment Index',
      kpi3Val: '16 Weeks',
      kpi3Label: 'Operating Model Rollout',
      ctaParam: 'Management Consulting',
      triggers: [
        ['Matrix Decision Paralysis', 'Unclear P&L ownership between regional heads and global functional executives.'],
        ['Post-Merger Culture Clash', 'Merged entities operating duplicate systems and conflicting incentive structures post-close.'],
        ['Leadership Bandwidth Strain', 'C-suite stretched thin managing strategic transformation alongside quarterly business delivery.'],
        ['Change Fatigue', 'Prior initiatives stalling after kickoff due to weak middle-management accountability.'],
      ],
      timeline: [
        ['Weeks 1–3', 'Org Health & Decision Rights Audit', 'Span-of-control telemetry, leadership interviews, and RACI friction mapping.'],
        ['Weeks 4–6', 'Target Operating Model Design', 'Clarifying P&L centers, shared-service governance, and executive scorecard incentives.'],
        ['Weeks 7–9', 'Transition PMO & Change Cascading', 'Mobilizing Transformation Management Office and leadership alignment workshops.'],
        ['Weeks 10–12', 'Governance Cadence Embed', 'Quarterly business review architecture and board reporting standardization.'],
      ],
      chartBars: [
        { label: 'Org Baseline', base: 40, target: 48 },
        { label: 'RACI Reset', base: 41, target: 64 },
        { label: 'TMO Launch', base: 42, target: 80 },
        { label: 'Steady State', base: 43, target: 92 },
      ],
    },
  };

  function initServiceDetails() {
    const container = document.querySelector('[data-practice-view]');
    if (!container) return;

    const buttons = document.querySelectorAll('[data-practice-btn]');
    const params = new URLSearchParams(window.location.search);
    const initialKey = PRACTICE_DATA[params.get('practice')] ? params.get('practice') : 'strategy';

    function renderPractice(key) {
      const data = PRACTICE_DATA[key] || PRACTICE_DATA.strategy;
      const setText = (sel, text) => {
        const el = container.querySelector(sel);
        if (el) el.textContent = text;
      };

      setText('[data-p-badge]', data.badge);
      setText('[data-p-title]', data.title);
      setText('[data-p-summary]', data.summary);
      setText('[data-p-kpi1-val]', data.kpi1Val);
      setText('[data-p-kpi1-label]', data.kpi1Label);
      setText('[data-p-kpi2-val]', data.kpi2Val);
      setText('[data-p-kpi2-label]', data.kpi2Label);
      setText('[data-p-kpi3-val]', data.kpi3Val);
      setText('[data-p-kpi3-label]', data.kpi3Label);

      const ctaLink = container.querySelector('[data-p-cta]');
      if (ctaLink) {
        ctaLink.setAttribute('href', `contact.html?practice=${encodeURIComponent(data.ctaParam)}`);
      }

      const triggersWrap = container.querySelector('[data-p-triggers]');
      if (triggersWrap) {
        triggersWrap.innerHTML = data.triggers
          .map(
            ([t, desc], idx) => `
          <div class="card-corporate flex flex-col gap-2">
            <span class="font-heading text-xs font-bold uppercase tracking-kicker text-gold-600 dark:text-gold-400">Trigger 0${idx + 1}</span>
            <h3 class="font-heading text-lg font-bold text-navy-900 dark:text-white">${t}</h3>
            <p class="text-sm text-coolgrey-600 dark:text-coolgrey-300">${desc}</p>
          </div>`
          )
          .join('');
      }

      const timelineWrap = container.querySelector('[data-p-timeline]');
      if (timelineWrap) {
        timelineWrap.innerHTML = data.timeline
          .map(
            ([wk, phase, desc], idx) => `
          <div class="relative rounded-corporate border border-coolgrey-200 bg-white p-6 shadow-corporate dark:border-navy-700 dark:bg-navy-800">
            <div class="mb-3 flex items-center justify-between">
              <span class="rounded-full bg-steel-100 px-3 py-1 font-heading text-xs font-bold text-steel-700 dark:bg-navy-900 dark:text-gold-400">${wk}</span>
              <span class="font-heading text-xs font-bold text-coolgrey-400">Phase 0${idx + 1}</span>
            </div>
            <h3 class="font-heading text-lg font-bold text-navy-900 dark:text-white">${phase}</h3>
            <p class="mt-2 text-sm text-coolgrey-600 dark:text-coolgrey-300">${desc}</p>
          </div>`
          )
          .join('');
      }

      // Update SVG comparative bars
      data.chartBars.forEach((item, idx) => {
        const barBase = container.querySelector(`[data-bar-base="${idx}"]`);
        const barTarget = container.querySelector(`[data-bar-target="${idx}"]`);
        const barLabel = container.querySelector(`[data-bar-label="${idx}"]`);
        const barVal = container.querySelector(`[data-bar-val="${idx}"]`);
        if (barBase) {
          const h = Math.round((item.base / 100) * 140);
          barBase.setAttribute('y', String(180 - h));
          barBase.setAttribute('height', String(h));
        }
        if (barTarget) {
          const h = Math.round((item.target / 100) * 140);
          barTarget.setAttribute('y', String(180 - h));
          barTarget.setAttribute('height', String(h));
        }
        if (barLabel) barLabel.textContent = item.label;
        if (barVal) barVal.textContent = `${item.target}`;
      });

      buttons.forEach((btn) => {
        const active = btn.getAttribute('data-practice-btn') === key;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('bg-gold-500', active);
        btn.classList.toggle('text-navy-950', active);
        btn.classList.toggle('border-gold-500', active);
        btn.classList.toggle('bg-white/10', !active);
        btn.classList.toggle('text-white', !active);
        btn.classList.toggle('border-white/20', !active);
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-practice-btn');
        renderPractice(key);
        const url = new URL(window.location.href);
        url.searchParams.set('practice', key);
        window.history.replaceState({}, '', url.toString());
      });
    });

    renderPractice(initialKey);
  }

  /* ==========================================================================
     7. SERVICES FILTER (services.html) & BLOG FILTER (blog.html) & 404 SEARCH
     ========================================================================== */
  function initFilters() {
    // Services filter
    const svcFilterBtns = document.querySelectorAll('[data-svc-filter]');
    const svcCards = document.querySelectorAll('[data-svc-card]');
    if (svcFilterBtns.length && svcCards.length) {
      svcFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const cat = btn.getAttribute('data-svc-filter');
          svcFilterBtns.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.classList.toggle('bg-navy-900', active);
            b.classList.toggle('text-white', active);
            b.classList.toggle('dark:bg-gold-500', active);
            b.classList.toggle('dark:text-navy-950', active);
            b.classList.toggle('bg-white', !active);
            b.classList.toggle('text-navy-900', !active);
            b.classList.toggle('dark:bg-navy-800', !active);
            b.classList.toggle('dark:text-coolgrey-200', !active);
          });
          svcCards.forEach((card) => {
            const tags = (card.getAttribute('data-svc-card') || '').split(',');
            const show = cat === 'all' || tags.includes(cat);
            card.classList.toggle('hidden', !show);
          });
        });
      });
    }

    // Blog filter + live search
    const blogBtns = document.querySelectorAll('[data-blog-filter]');
    const blogCards = document.querySelectorAll('[data-blog-card]');
    const blogSearch = document.querySelector('[data-blog-search]');
    const blogEmpty = document.querySelector('[data-blog-empty]');
    const blogCount = document.querySelector('[data-blog-count]');

    if (blogCards.length) {
      let currentCat = 'all';
      let currentQuery = '';

      // Pass each card's cover image to blog-details.html so it shows the same image
      blogCards.forEach((card) => {
        const img = card.querySelector('img');
        const file = img ? (img.getAttribute('src') || '').split('/').pop() : '';
        if (!file) return;
        card.querySelectorAll('a[href^="blog-details.html"]').forEach((link) => {
          const base = (link.getAttribute('href') || 'blog-details.html').split('?')[0];
          link.setAttribute('href', `${base}?img=${encodeURIComponent(file)}`);
        });
      });

      function applyBlogFilter() {
        let visible = 0;
        blogCards.forEach((card) => {
          const cat = card.getAttribute('data-blog-cat') || '';
          const text = (card.textContent || '').toLowerCase();
          const catOk = currentCat === 'all' || cat === currentCat;
          const qOk = !currentQuery || text.includes(currentQuery);
          const show = catOk && qOk;
          card.classList.toggle('hidden', !show);
          if (show) visible += 1;
        });
        if (blogEmpty) blogEmpty.classList.toggle('hidden', visible > 0);
        if (blogCount) blogCount.textContent = `Showing ${visible} ${visible === 1 ? 'briefing' : 'briefings'}`;
      }

      blogBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentCat = btn.getAttribute('data-blog-filter') || 'all';
          blogBtns.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.classList.toggle('bg-navy-900', active);
            b.classList.toggle('text-white', active);
            b.classList.toggle('dark:bg-gold-500', active);
            b.classList.toggle('dark:text-navy-950', active);
            b.classList.toggle('bg-white', !active);
            b.classList.toggle('text-navy-900', !active);
            b.classList.toggle('dark:bg-navy-800', !active);
            b.classList.toggle('dark:text-coolgrey-200', !active);
          });
          applyBlogFilter();
        });
      });

      if (blogSearch) {
        blogSearch.addEventListener('input', (e) => {
          currentQuery = (e.target.value || '').trim().toLowerCase();
          applyBlogFilter();
        });
      }
    }

    // 404 Smart Site Directory Filter
    const dirInput = document.querySelector('[data-directory-search]');
    const dirItems = document.querySelectorAll('[data-directory-item]');
    const dirEmpty = document.querySelector('[data-directory-empty]');
    if (dirInput && dirItems.length) {
      dirInput.addEventListener('input', (e) => {
        const q = (e.target.value || '').trim().toLowerCase();
        let count = 0;
        dirItems.forEach((item) => {
          const match = !q || (item.textContent || '').toLowerCase().includes(q);
          item.classList.toggle('hidden', !match);
          if (match) count += 1;
        });
        if (dirEmpty) dirEmpty.classList.toggle('hidden', count > 0);
      });
    }
  }

  /* ==========================================================================
     7b. BLOG DETAILS HERO IMAGE (?img=...)
     ========================================================================== */
  function initBlogDetails() {
    const hero = document.querySelector('[data-blog-hero]');
    if (!hero) return;

    const params = new URLSearchParams(window.location.search);
    const file = params.get('img') || '';

    // Only accept a plain image filename (no paths, quotes, or traversal)
    if (!/^[a-z0-9][a-z0-9-]*\.(?:jpe?g|png|webp|avif)$/i.test(file)) return;

    hero.style.backgroundImage = `url('./assets/images/${file}')`;
  }

  /* ==========================================================================
     8. FAQ ACCORDION (contact.html)
     ========================================================================== */
  function initAccordions() {
    document.querySelectorAll('[data-accordion-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const targetId = trigger.getAttribute('aria-controls');
        const panel = targetId ? document.getElementById(targetId) : null;
        const icon = trigger.querySelector('[data-accordion-icon]');

        trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) {
          panel.classList.toggle('hidden', expanded);
        }
        if (icon) {
          icon.classList.toggle('rotate-180', !expanded);
        }
      });
    });
  }

  /* ==========================================================================
     9. FORM VALIDATION (CONTACT CONSULTATION FORM & BRIEFING SIGNUPS)
     ========================================================================== */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  }

  function initForms() {
    // Contact Consultation Enquiry Form
    const contactForm = document.getElementById('consultation-form');
    if (contactForm) {
      const dateInput = contactForm.querySelector('#preferred-date');
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const todayStr = `${yyyy}-${mm}-${dd}`;
      if (dateInput) {
        dateInput.setAttribute('min', todayStr);
      }

      // Pre-fill from query params
      const urlParams = new URLSearchParams(window.location.search);
      const qIndustry = urlParams.get('industry');
      const qPractice = urlParams.get('practice');
      const industrySel = contactForm.querySelector('#industry');
      const serviceSel = contactForm.querySelector('#service-interest');
      if (qIndustry && industrySel) {
        Array.from(industrySel.options).forEach((opt) => {
          if (opt.value.toLowerCase() === qIndustry.toLowerCase()) {
            industrySel.value = opt.value;
          }
        });
      }
      if (qPractice && serviceSel) {
        Array.from(serviceSel.options).forEach((opt) => {
          if (opt.value.toLowerCase() === qPractice.toLowerCase()) {
            serviceSel.value = opt.value;
          }
        });
      }

      const challengeEl = contactForm.querySelector('#business-challenge');
      const charCountEl = document.querySelector('[data-char-count]');
      if (challengeEl && charCountEl) {
        const updateCount = () => {
          const len = challengeEl.value.trim().length;
          charCountEl.textContent = `${len} characters (minimum 20)`;
        };
        updateCount();
        challengeEl.addEventListener('input', updateCount);
      }

      function setFieldError(field, message) {
        const errEl = contactForm.querySelector(`[data-error-for="${field.id}"]`);
        if (message) {
          field.setAttribute('aria-invalid', 'true');
          field.classList.add('border-red-600', 'dark:border-red-400');
          if (errEl) {
            errEl.textContent = message;
            errEl.classList.remove('hidden');
          }
          return false;
        }
        field.removeAttribute('aria-invalid');
        field.classList.remove('border-red-600', 'dark:border-red-400');
        if (errEl) {
          errEl.textContent = '';
          errEl.classList.add('hidden');
        }
        return true;
      }

      function validateField(field) {
        const val = (field.value || '').trim();
        switch (field.id) {
          case 'full-name':
            return setFieldError(field, val.length < 2 ? 'Please enter your full name.' : '');
          case 'work-email':
            return setFieldError(field, !isValidEmail(val) ? 'Please enter a valid corporate email address.' : '');
          case 'company-name':
            return setFieldError(field, val.length < 2 ? 'Please enter your company or organization name.' : '');
          case 'industry':
            return setFieldError(field, !val ? 'Please select your primary industry.' : '');
          case 'service-interest':
            return setFieldError(field, !val ? 'Please select a consulting practice of interest.' : '');
          case 'preferred-date':
            if (!val) return setFieldError(field, 'Please select a preferred consultation date.');
            if (val < todayStr) return setFieldError(field, 'Preferred consultation date cannot be in the past.');
            return setFieldError(field, '');
          case 'business-challenge':
            return setFieldError(
              field,
              val.length < 20 ? 'Please summarize your business challenge (at least 20 characters).' : ''
            );
          case 'nda-consent':
            return setFieldError(
              field,
              !field.checked ? 'Please confirm NDA & privacy acknowledgement to proceed.' : ''
            );
          default:
            return true;
        }
      }

      const fields = contactForm.querySelectorAll('input, select, textarea');
      fields.forEach((f) => {
        f.addEventListener('blur', () => validateField(f));
        f.addEventListener('change', () => validateField(f));
      });

      const formBox = document.getElementById('consultation-form-container');
      const successBox = document.getElementById('consultation-success');
      const resetBtn = document.getElementById('reset-consultation-btn');

      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let allValid = true;
        let firstInvalid = null;
        fields.forEach((f) => {
          if (!validateField(f)) {
            allValid = false;
            if (!firstInvalid) firstInvalid = f;
          }
        });

        if (!allValid) {
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        const refCode = `BP-${yyyy}-${Math.floor(1000 + Math.random() * 9000)}`;
        const setSummary = (id, val) => {
          const el = document.getElementById(id);
          if (el) el.textContent = val;
        };
        setSummary('summary-ref', refCode);
        setSummary('summary-company', contactForm.querySelector('#company-name').value.trim());
        setSummary('summary-industry', contactForm.querySelector('#industry').value);
        setSummary('summary-service', contactForm.querySelector('#service-interest').value);
        setSummary('summary-date', contactForm.querySelector('#preferred-date').value);

        if (formBox && successBox) {
          formBox.classList.add('hidden');
          successBox.classList.remove('hidden');
          successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      if (resetBtn && formBox && successBox) {
        resetBtn.addEventListener('click', () => {
          contactForm.reset();
          successBox.classList.add('hidden');
          formBox.classList.remove('hidden');
        });
      }
    }

    // Newsletter & Coming Soon notification forms
    document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
      const emailInput = form.querySelector('input[type="email"]');
      const feedbackEl = form.querySelector('[data-form-feedback]');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = emailInput ? emailInput.value.trim() : '';
        if (!isValidEmail(val)) {
          if (emailInput) {
            emailInput.setAttribute('aria-invalid', 'true');
            emailInput.focus();
          }
          if (feedbackEl) {
            feedbackEl.textContent = 'Please provide a valid corporate email address.';
            feedbackEl.className = 'mt-3 text-sm font-medium text-red-600 dark:text-red-400';
            feedbackEl.classList.remove('hidden');
          }
          return;
        }

        if (emailInput) emailInput.removeAttribute('aria-invalid');
        if (feedbackEl) {
          feedbackEl.textContent = `Confirmed — executive briefings will be routed to ${val}.`;
          feedbackEl.className = 'mt-3 text-sm font-medium text-emerald-700 dark:text-emerald-400';
          feedbackEl.classList.remove('hidden');
        }
        form.reset();
      });
    });
  }

  /* ==========================================================================
     10. COMING SOON LIVE COUNTDOWN TIMER
     ========================================================================== */
  function initCountdown() {
    const timerRoot = document.querySelector('[data-countdown-root]');
    if (!timerRoot) return;

    const daysEl = timerRoot.querySelector('[data-cd-days]');
    const hoursEl = timerRoot.querySelector('[data-cd-hours]');
    const minsEl = timerRoot.querySelector('[data-cd-mins]');
    const secsEl = timerRoot.querySelector('[data-cd-secs]');

    // Target 18 days, 14 hours ahead for realistic executive portal launch countdown
    const targetMs = Date.now() + ((18 * 24 + 14) * 3600 + 27 * 60 + 45) * 1000;

    function tick() {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minsEl) minsEl.textContent = String(mins).padStart(2, '0');
      if (secsEl) secsEl.textContent = String(secs).padStart(2, '0');
    }

    tick();
    window.setInterval(tick, 1000);
  }

  /* ==========================================================================
     BOOTSTRAP ALL MODULES ON DOM READY
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initPreferences();
    initNavigation();
    initScrollReveal();
    initTabs();
    initHomeInteractive();
    initServiceDetails();
    initFilters();
    initBlogDetails();
    initAccordions();
    initForms();
    initCountdown();
  });
})();
