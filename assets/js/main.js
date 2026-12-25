/* ==========================================================================
   FinRock Wealth Academy — preview site interactions
   All data below is illustrative sample content for the approval preview.
   No data is sent anywhere; demo form leads are stored in localStorage only.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------ Helpers ------------------------------ */

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  const escapeHtml = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const scrollBehavior = () => (reduceMotion ? 'auto' : 'smooth');

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ------------------------------ Toast ------------------------------ */

  const toast = $('#toast');
  const toastText = $('[data-toast-text]', toast);
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3400);
  }

  /* ------------------------------ Program data (sample) ------------------------------ */

  const PROGRAMS = [
    {
      id: 'ai',
      num: '01',
      category: 'ai',
      featured: true,
      badge: 'Flagship track',
      badgeClass: 'badge--gold',
      title: 'AI-Powered <em>Trading Systems</em>',
      plainTitle: 'AI-Powered Trading Systems',
      tagline:
        'Build a modern trading workflow — combining price action, market data and AI-assisted research, journaling and review.',
      chips: ['Live + recorded', 'AI workflow labs', 'Capstone project'],
      duration: '12 weeks',
      mode: 'Live online + labs',
      level: 'Intermediate',
      fee: 'Fee on request',
      lead:
        'Our flagship program for traders who want a repeatable, data-informed process. You will learn to combine market structure, indicators, market data and AI assistants into one workflow — from idea generation to journal review.',
      outcomes: [
        'Build a personal, AI-assisted pre-market routine',
        'Use market data to filter setups instead of chasing every move',
        'Prompt AI tools for research, summaries and trade reviews',
        'Automate journaling and spot recurring behaviour leaks',
        'Leave with a rules-based trading plan you can track weekly',
      ],
      modules: [
        { title: 'Data foundations', detail: 'Reading price, volume, volatility and market breadth without information overload.' },
        { title: 'AI research workflow', detail: 'Using AI assistants to summarise news, earnings and macro context responsibly.' },
        { title: 'Signal and filter design', detail: 'Turning a chart idea into clear entry, stop, target and invalidation rules.' },
        { title: 'Journaling with AI', detail: 'Building a structured trade journal and extracting weekly behaviour insights.' },
        { title: 'Systemising your review', detail: 'A weekly review cadence and dashboard that measures process, not just P&L.' },
      ],
      delivery:
        'Live online classes with recorded replays, guided AI workflow labs, a capstone trading-plan project and weekly mentor review. Batch dates, tools and faculty to be confirmed.',
    },
    {
      id: 'foundation',
      num: '02',
      category: 'foundation',
      featured: false,
      badge: 'Foundation',
      badgeClass: 'badge--gold-soft',
      title: 'Stock Market <em>Foundation</em>',
      plainTitle: 'Stock Market Foundation',
      tagline:
        'Go from “what is a share?” to reading a chart and placing your first risk-defined trade with confidence.',
      chips: ['Beginner friendly', 'Zero prerequisites', 'Live + recorded'],
      duration: '6 weeks',
      mode: 'Live online',
      level: 'Beginner',
      fee: 'Fee on request',
      lead:
        'A patient, jargon-free introduction to the stock market. You will learn how exchanges and brokers work, how to read a chart, and how to think about risk before you place a single trade.',
      outcomes: [
        'Understand how exchanges, brokers and order types work',
        'Read price charts, volume and basic indicators',
        'Know the difference between investing and trading',
        'Place a trade with a defined stop and position size',
        'Build the habit of a simple pre-trade checklist',
      ],
      modules: [
        { title: 'How markets work', detail: 'Exchanges, indices, sectors, participants and the lifecycle of a trade.' },
        { title: 'Reading your first chart', detail: 'Candlesticks, timeframes, trends, support and resistance.' },
        { title: 'Orders and execution', detail: 'Market, limit, stop-loss and bracket orders — and when each makes sense.' },
        { title: 'Investing versus trading', detail: 'Time horizon, fundamentals and the role of index and sector context.' },
        { title: 'Your first trade plan', detail: 'Risk-first position sizing and a simple checklist before every entry.' },
      ],
      delivery:
        'Live online sessions twice a week with recordings, worksheets and a beginner-friendly doubt-clearing thread. Batch schedule and faculty to be confirmed.',
    },
    {
      id: 'technical',
      num: '03',
      category: 'technical',
      featured: false,
      badge: 'Technical analysis',
      badgeClass: 'badge--dark',
      title: 'Technical Analysis <em>&amp; Price Action</em>',
      plainTitle: 'Technical Analysis & Price Action',
      tagline:
        'Learn to read structure, momentum and market context — and build a chart-reading process that works across timeframes.',
      chips: ['Chart-first', 'Case studies', 'Live practice'],
      duration: '8 weeks',
      mode: 'Live online + practice',
      level: 'Beginner to intermediate',
      fee: 'Fee on request',
      lead:
        'A chart-first program focused on how price actually moves. You will practise marking structure, reading candles and momentum, and turning analysis into risk-defined trade ideas.',
      outcomes: [
        'Identify trend, range and transition phases',
        'Mark high-probability support, resistance and liquidity zones',
        'Read candles, volume and momentum together',
        'Build entries, stops and targets from structure',
        'Back-test and document setups in a journal',
      ],
      modules: [
        { title: 'Market structure', detail: 'Trends, ranges, swings and how to identify a change of character.' },
        { title: 'Candles and momentum', detail: 'Reading price action, volume and momentum at key levels.' },
        { title: 'Levels that matter', detail: 'Support, resistance, supply-demand zones and liquidity sweeps.' },
        { title: 'Multi-timeframe analysis', detail: 'Aligning the higher-timeframe bias with lower-timeframe entries.' },
        { title: 'Entries, stops, targets', detail: 'Turning analysis into a risk-defined trade idea.' },
        { title: 'Back-testing and practice', detail: 'Structured chart drills and a journal template to build screen time.' },
      ],
      delivery:
        'Live chart walkthroughs, recorded lessons, weekly chart drills and a sample library of annotated case studies. Batch dates and faculty to be confirmed.',
    },
    {
      id: 'derivatives',
      num: '04',
      category: 'derivatives',
      featured: false,
      badge: 'Derivatives',
      badgeClass: 'badge--dark',
      title: 'Options &amp; <em>Derivatives Mastery</em>',
      plainTitle: 'Options & Derivatives Mastery',
      tagline:
        'Understand futures and options from first principles — payoffs, Greeks and risk management, without the jargon.',
      chips: ['Derivatives', 'Risk-first', 'Payoff drills'],
      duration: '8 weeks',
      mode: 'Live online + drills',
      level: 'Intermediate',
      fee: 'Fee on request',
      lead:
        'Cut through the noise around F&O. This track explains futures and options through payoff diagrams, simple examples and risk-first position management — with plenty of practice on real option chains.',
      outcomes: [
        'Understand futures and options contracts and their payoffs',
        'Read option chains, premiums and implied volatility',
        'Interpret delta, theta, vega and gamma intuitively',
        'Structure hedges and defined-risk strategies',
        'Recognise common derivative mistakes before they happen',
      ],
      modules: [
        { title: 'Derivatives basics', detail: 'Contracts, margin, lot size, expiry and how futures and options differ.' },
        { title: 'Option pricing intuition', detail: 'Intrinsic value, time value, implied volatility and the Greeks without the maths fear.' },
        { title: 'Reading the option chain', detail: 'Open interest, PCR, liquidity and what the chain is telling you.' },
        { title: 'Risk-defined strategies', detail: 'Spreads, covered calls and protective structures explained with payoff diagrams.' },
        { title: 'Position management', detail: 'Adjustments, exits and the behavioural traps around expiry.' },
      ],
      delivery:
        'Live online sessions, payoff-diagram drills, option-chain exercises and recorded replays. Batch dates and faculty to be confirmed.',
    },
    {
      id: 'risk',
      num: '05',
      category: 'foundation',
      featured: false,
      badge: 'Foundation',
      badgeClass: 'badge--gold-soft',
      title: 'Risk, Psychology <em>&amp; P&amp;L</em>',
      plainTitle: 'Risk, Psychology & P&L',
      tagline:
        'The most underrated edge: a risk plan you can follow and a mindset that survives drawdowns.',
      chips: ['Open to all levels', 'Templates included', 'Journal reviews'],
      duration: '4 weeks',
      mode: 'Live online + journal review',
      level: 'All levels',
      fee: 'Fee on request',
      lead:
        'The class most traders wish they had taken first. You will learn how to size positions consistently, set daily risk limits and manage the emotions that turn a small loss into a large one.',
      outcomes: [
        'Set risk per trade and daily loss limits',
        'Size positions consistently across markets',
        'Recognise and interrupt impulsive trading',
        'Track P&L by process, not just outcome',
        'Build a weekly review habit that sticks',
      ],
      modules: [
        { title: 'Risk-first thinking', detail: 'Account risk, position risk and the maths of drawdown.' },
        { title: 'Sizing across markets', detail: 'Equities, futures, options and FX in practice.' },
        { title: 'The trader’s psychology', detail: 'Fear, greed, revenge trading, FOMO and overconfidence.' },
        { title: 'Journaling and reviewing', detail: 'Metrics that matter, a weekly review template and continuous improvement.' },
      ],
      delivery:
        'Four live online workshops, a printable risk plan and journal template, and two group journal-review sessions. Schedule and faculty to be confirmed.',
    },
  ];

  const programById = (id) => PROGRAMS.find((p) => p.id === id);

  /* ------------------------------ Article data (sample) ------------------------------ */

  const ARTICLES = {
    gold: {
      category: 'Market wrap',
      read: '5 min read',
      image: 'assets/img/photos/gold-bars.jpg',
      imageAlt: 'Stacked gold bars under warm light',
      title: 'Gold at a crossroads: what the charts are saying',
      standfirst:
        'Real yields, the dollar and one well-worn range. A calm, chart-first look at what traders will be watching in gold this week.',
      body: [
        { h: 'The big picture' },
        { p: 'Gold has spent recent weeks coiling inside a familiar range while the dollar and real yields have traded in their own, equally uncertain, ranges. That is not a prediction — it is a description of a market waiting for a catalyst.' },
        { p: 'In our sample brief, we would mark two levels: the top of the range, where sellers have repeatedly appeared, and the higher low that bulls have defended. Until one of those breaks on strong volume, the middle of the range is where traders typically get chopped up.' },
        { h: 'What we would watch' },
        { p: 'First, the reaction to US inflation and labour-market data — gold often moves sharply around those releases. Second, the direction of real yields; when they fall, gold tends to find support. Third, the dollar index, because a stronger dollar usually acts as a headwind.' },
        { callout: 'Process reminder: a range is not a direction. Wait for a close beyond the range, then define where the idea would be proven wrong.' },
        { h: 'The risk angle' },
        { p: 'News-driven moves in gold can be violent and gap quickly through stops. Position size should always assume slippage. A tight stop on the wrong side of a data release is often worse than no trade at all.' },
        { p: 'This is sample educational commentary, not a recommendation to buy or sell gold. Always do your own research and consult a registered adviser where needed.' },
      ],
    },
    checklist: {
      category: 'Risk note',
      read: '4 min read',
      image: 'assets/img/photos/analytics.jpg',
      imageAlt: 'Performance charts on a tablet screen',
      title: 'The 4-point pre-trade checklist every new trader needs',
      standfirst:
        'Before you click buy or sell, four questions separate a planned trade from an expensive impulse.',
      body: [
        { p: 'Most new traders spend their energy looking for the perfect entry. Experienced traders spend it deciding whether a trade deserves to exist at all. A short checklist, written down and used every time, is one of the simplest ways to close that gap.' },
        { h: '1. Is my stop defined — before I enter?' },
        { p: 'A stop is not a pessimistic extra; it is the price that tells you the idea was wrong. If you cannot say it out loud in one sentence, the trade is not ready.' },
        { h: '2. Is my risk 1% or less of my account?' },
        { p: 'Risking a fixed, small percentage per trade keeps any single loss from deciding your month. In the FinRock Risk Lab you can see how account size, stop distance and risk percentage translate into position size.' },
        { h: '3. Is my reward worth the risk?' },
        { p: 'A plan risking 1 to make 0.5 needs a very high win rate to succeed. Many process-driven traders look for at least 1.5× to 2× reward per unit of risk — and still accept that any single trade can lose.' },
        { h: '4. Is this setup written in my plan?' },
        { p: 'If it is not in your plan, it is not a setup. It is a hope. The checklist exists to protect you from yourself on days when the market feels fastest.' },
        { callout: 'If any answer is “no”, the trade can wait. There is always another setup.' },
        { p: 'This article is sample educational content and not investment advice.' },
      ],
    },
    ai: {
      category: 'AI & data',
      read: '4 min read',
      image: 'assets/img/photos/market-screen.jpg',
      imageAlt: 'Laptop and phone showing trading charts on a dark desk',
      title: 'AI in trading: assistant, not oracle',
      standfirst:
        'AI is excellent at organising information and terrible at guaranteeing outcomes. Here is how to use it without handing over your judgment.',
      body: [
        { p: 'Search “AI trading” and you will find two camps: one promising a machine that prints money, the other insisting the whole idea is nonsense. The useful truth sits in the middle. AI is a powerful assistant for research, organisation and review — and a poor replacement for a risk plan.' },
        { h: 'Where AI genuinely helps' },
        { p: 'Summarising earnings calls and macro news before the open. Turning a messy trade journal into patterns you can actually see. Drafting a pre-market checklist so you start the day with a routine instead of a blank screen. Reviewing your own reasoning and pointing out contradictions.' },
        { p: 'These tasks are about reducing noise and saving time. They do not tell you what the next candle will do, and any tool that claims it does should be treated with scepticism.' },
        { h: 'Where it goes wrong' },
        { p: 'The danger is automation bias: trusting a confident-sounding answer more than your own process. AI models can be wrong, can miss context and can sound certain when they should not. A bullish-sounding summary is not a reason to override your stop.' },
        { callout: 'Treat AI output like a research note from a clever intern: useful, worth checking, never the final word.' },
        { h: 'A simple workflow' },
        { p: 'Use AI before the session to prepare, not during the session to decide. Prepare your levels and watchlist, write your plan, then let the market and your rules take over. After the session, feed your journal into your workflow and look for repeated mistakes — that is where the real edge compounds.' },
        { p: 'This is sample educational content. FinRock Wealth Academy does not sell trading signals or promise returns.' },
      ],
    },
  };

  /* ------------------------------ Legal content (sample) ------------------------------ */

  const LEGAL = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'Sample policy for the preview website',
      sections: [
        { h: '1. About this preview', p: 'This is a sample privacy policy for a preview website. Before launch it must be reviewed and replaced with a policy that reflects FinRock Wealth Academy’s actual data practices and the laws that apply to it.' },
        { h: '2. What this preview stores', p: 'On this preview site, information you enter into the enquiry form or newsletter signup is stored only in your own browser using localStorage. It is not transmitted to FinRock, to us, or to any third party, and it is not used for marketing.' },
        { h: '3. Removing your data', p: 'You can delete this preview data at any time by clearing your browser’s site data or localStorage. Once the live website is connected to a real enquiry system, a full privacy policy covering collection, purpose, retention, sharing, your rights and contact details will be published here.' },
        { h: '4. Cookies and third parties', p: 'This preview does not use analytics or advertising cookies. Links to Telegram and Instagram are external services governed by their own privacy policies.' },
      ],
    },
    terms: {
      title: 'Terms of Use',
      updated: 'Sample terms for the preview website',
      sections: [
        { h: '1. Educational purpose only', p: 'FinRock Wealth Academy provides trading education. Nothing on this website or in its programs is investment advice, a recommendation, or a solicitation to buy or sell any security, derivative or other financial product. We do not manage funds, provide tips or guarantee any result.' },
        { h: '2. Preview content', p: 'This website is a preview. Programs, durations, schedules, modes of delivery, faculty, fees, learner figures, reviews, articles and contact details shown are illustrative sample content and may change. Fees are currently shown as “Fee on request”.' },
        { h: '3. Risk acknowledgement', p: 'Trading and investing involve risk of loss, including the loss of your entire capital. Past performance is not indicative of future results. You are solely responsible for your decisions and should consult a SEBI-registered investment adviser or other qualified professional where appropriate.' },
        { h: '4. Intellectual property and conduct', p: 'Course materials are for your personal learning and may not be resold or redistributed. You agree to use this website lawfully and not to misuse, copy or disrupt it.' },
      ],
    },
    refund: {
      title: 'Refund Policy',
      updated: 'Sample policy — final terms to be confirmed before launch',
      sections: [
        { h: '1. Preview notice', p: 'No payments can be made on this preview website. The final refund, cancellation and batch-transfer terms will be published here before any program is sold.' },
        { h: '2. What the final policy will cover', p: 'For reference, the final policy is expected to describe: the cooling-off window after enrolment, how refunds are calculated if you have already accessed live sessions or recordings, the process for requesting a refund, expected timelines and how batch transfers or deferrals are handled.' },
        { h: '3. Fairness and clarity', p: 'Our intent is a policy written in plain language, shown before checkout, and applied consistently. For questions in the meantime, reach the team on Telegram at @finrockacademy.' },
      ],
    },
  };

  /* ------------------------------ Stories data (sample) ------------------------------ */

  const STORIES = [
    {
      initials: 'AM',
      name: 'Arjun Menon',
      meta: 'Kochi, India · Cohort ’25',
      course: 'Technical Analysis & Price Action',
      quote:
        'I came in chasing tips and left with a process. The live chart sessions taught me to wait for my setup instead of trading every tick. The journal reviews were the real turning point.',
    },
    {
      initials: 'SA',
      name: 'Sara Al-Hajri',
      meta: 'Doha, Qatar · Cohort ’25',
      course: 'AI-Powered Trading Systems',
      quote:
        'The AI workflow was a lightbulb moment. I stopped staring at ten tabs and started following one repeatable pre-market routine. My journal finally gets reviewed every week.',
    },
    {
      initials: 'RK',
      name: 'Rohan Kapoor',
      meta: 'Dubai, UAE · Cohort ’24',
      course: 'Options & Derivatives Mastery',
      quote:
        'I had traded options for a year without truly understanding theta. The payoff diagrams and position-management drills helped me see risk clearly — and trade far less emotionally.',
    },
    {
      initials: 'MN',
      name: 'Meera Nair',
      meta: 'Bengaluru, India · Cohort ’25',
      course: 'Stock Market Foundation',
      quote:
        'I started with zero knowledge and a lot of hesitation. The classes were patient, practical and never promised shortcuts. I now read charts calmly and know why I enter or skip a trade.',
    },
    {
      initials: 'FR',
      name: 'Faiz Rahman',
      meta: 'Doha, Qatar · Cohort ’24',
      course: 'Risk, Psychology & P&L',
      quote:
        'The journal review changed how I see my P&L. I still have red days, but I have a plan for them now — and I no longer let one loss decide my week.',
    },
  ];

  /* ------------------------------ Header / navigation ------------------------------ */

  const header = $('[data-header]');
  const nav = $('[data-nav]');
  const navToggle = $('[data-nav-toggle]');
  const progressBar = $('[data-scroll-progress]');
  const navLinks = $$('[data-nav-link]');
  const navSections = navLinks
    .map((link) => ({ link, section: $(link.getAttribute('href')) }))
    .filter((item) => item.section);

  function openNav() {
    if (!nav) return;
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeNav(returnFocus) {
    if (!nav || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    if (!modal.classList.contains('is-open')) document.body.classList.remove('nav-open');
    if (returnFocus) navToggle.focus({ preventScroll: true });
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      if (nav.classList.contains('is-open')) closeNav();
      else openNav();
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => closeNav());
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('is-open')) return;
      if (event.target.closest('[data-nav-toggle]') || nav.contains(event.target)) return;
      closeNav();
    });
  }

  function updateActiveNav(y) {
    if (!navSections.length) return;
    const headerH = header ? header.offsetHeight : 78;
    const probe = y + headerH + 150;
    const admissionsSection = $('#admissions');
    const navZoneEnd = admissionsSection ? admissionsSection.getBoundingClientRect().top + y : Infinity;
    let current = null;
    let currentTop = -Infinity;
    if (probe < navZoneEnd) {
      navSections.forEach(({ link, section }) => {
        const top = section.getBoundingClientRect().top + y;
        if (top <= probe && top > currentTop) {
          current = link;
          currentTop = top;
        }
      });
    }
    navSections.forEach(({ link }) => {
      const isActive = link === current;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  let scrollTicking = false;
  function updateScrollUI() {
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    updateActiveNav(y);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        updateScrollUI();
      });
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) closeNav();
    updateScrollUI();
  });

  /* ------------------------------ Reveal on scroll ------------------------------ */

  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.06 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------ Hero market chart (demo data) ------------------------------ */

  const CHART = {
    '1D': {
      values: [24644, 24658, 24641, 24670, 24688, 24672, 24701, 24720, 24705, 24735, 24752, 24738, 24760, 24782, 24766, 24790, 24805, 24788, 24812, 24834, 24820, 24845, 24860, 24842, 24858, 24875, 24862, 24880, 24895, 24812.6],
      price: '24,812.60',
      change: '+168.40 (0.68%)',
      up: true,
      rsi: '58.4',
      range: 'Day range · 24,640 – 24,904',
    },
    '1W': {
      values: [24310, 24348, 24322, 24390, 24415, 24388, 24442, 24480, 24455, 24510, 24536, 24502, 24548, 24590, 24562, 24605, 24648, 24620, 24672, 24640, 24688, 24720, 24695, 24742, 24780, 24755, 24796, 24830, 24805, 24812.6],
      price: '24,812.60',
      change: '+502.40 (2.07%)',
      up: true,
      rsi: '61.2',
      range: 'Week range · 24,290 – 24,904',
    },
    '1M': {
      values: [23640, 23590, 23660, 23720, 23685, 23780, 23840, 23805, 23900, 23968, 23930, 24020, 23975, 24060, 24120, 24080, 24150, 24200, 24160, 24240, 24292, 24255, 24330, 24390, 24355, 24440, 24498, 24470, 24530, 24590, 24555, 24640, 24700, 24670, 24750, 24790, 24760, 24830, 24805, 24812.6],
      price: '24,812.60',
      change: '+1,172.60 (4.96%)',
      up: true,
      rsi: '63.8',
      range: 'Month range · 23,560 – 24,904',
    },
  };

  const chartLine = $('#hero-chart-line');
  const chartArea = $('#hero-chart-area');
  const chartGuide = $('#hero-chart-guide');
  const chartDot = $('#hero-chart-dot');
  const chartGlow = $('#hero-chart-dot-glow');
  const chartFlag = $('#hero-chart-flag');
  const chartPrice = $('[data-chart-price]');
  const chartChange = $('[data-chart-change]');
  const chartRsi = $('[data-chart-rsi]');
  const chartBias = $('[data-chart-bias]');
  const tfTabs = $$('[data-timeframe]');
  let chartAnimation = null;

  function buildChartGeometry(values) {
    const left = 14;
    const right = 546;
    const top = 34;
    const bottom = 204;
    const min = Math.min.apply(null, values);
    const max = Math.max.apply(null, values);
    const span = max - min || 1;
    const points = values.map((value, index) => [
      left + (index / (values.length - 1)) * (right - left),
      bottom - ((value - min) / span) * (bottom - top),
    ]);

    let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
    for (let i = 1; i < points.length - 1; i += 1) {
      const cx = points[i][0];
      const cy = points[i][1];
      const mx = (points[i][0] + points[i + 1][0]) / 2;
      const my = (points[i][1] + points[i + 1][1]) / 2;
      d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = points[points.length - 1];
    d += ` L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    const area = `${d} L${right} 224 L${left} 224 Z`;
    return { line: d, area, last };
  }

  function applyChart(timeframe, animate) {
    if (!chartLine || !CHART[timeframe]) return;
    const snapshot = CHART[timeframe];
    const geometry = buildChartGeometry(snapshot.values);

    chartLine.setAttribute('d', geometry.line);
    chartArea.setAttribute('d', geometry.area);

    [chartDot, chartGlow].forEach((dot) => {
      if (!dot) return;
      dot.setAttribute('cx', geometry.last[0].toFixed(1));
      dot.setAttribute('cy', geometry.last[1].toFixed(1));
    });

    if (chartGuide) {
      chartGuide.setAttribute('y1', geometry.last[1].toFixed(1));
      chartGuide.setAttribute('y2', geometry.last[1].toFixed(1));
      chartGuide.setAttribute('x1', '14');
      chartGuide.setAttribute('x2', geometry.last[0].toFixed(1));
    }

    if (chartFlag) chartFlag.textContent = snapshot.range;
    if (chartPrice) chartPrice.textContent = snapshot.price;
    if (chartRsi) chartRsi.textContent = snapshot.rsi;
    if (chartBias) chartBias.textContent = snapshot.up ? 'Bullish' : 'Bearish';
    if (chartChange) {
      chartChange.textContent = snapshot.change;
      chartChange.classList.toggle('delta--up', snapshot.up);
      chartChange.classList.toggle('delta--down', !snapshot.up);
    }

    if (chartAnimation) {
      try {
        chartAnimation.cancel();
      } catch (error) {
        /* noop */
      }
      chartLine.style.strokeDasharray = '';
      chartLine.removeAttribute('pathLength');
      chartAnimation = null;
    }

    if (animate && !reduceMotion && typeof chartLine.animate === 'function') {
      chartLine.setAttribute('pathLength', '1');
      chartLine.style.strokeDasharray = '1';
      chartAnimation = chartLine.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 720,
        easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
      });
      const resetLine = () => {
        chartLine.style.strokeDasharray = '';
        chartLine.removeAttribute('pathLength');
        chartAnimation = null;
      };
      chartAnimation.onfinish = resetLine;
      chartAnimation.oncancel = resetLine;
      if (chartArea && typeof chartArea.animate === 'function') {
        chartArea.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 640, easing: 'ease-out' });
      }
    }
  }

  tfTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const timeframe = tab.dataset.timeframe;
      if (!CHART[timeframe]) return;
      tfTabs.forEach((other) => {
        const isActive = other === tab;
        other.classList.toggle('is-active', isActive);
        other.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
      applyChart(timeframe, true);
    });
  });

  applyChart('1D', false);

  /* ------------------------------ Demo ticker ------------------------------ */

  const TICKERS = [
    { base: 24812.6, pct: 0.68, dec: 2, vol: 0.00055, price: 24812.6 },
    { base: 53124.35, pct: 0.42, dec: 2, vol: 0.0006, price: 53124.35 },
    { base: 81245.8, pct: -0.14, dec: 2, vol: 0.0005, price: 81245.8 },
    { base: 2398.4, pct: 0.36, dec: 2, vol: 0.00045, price: 2398.4 },
    { base: 67240, pct: -0.82, dec: 0, vol: 0.001, price: 67240 },
    { base: 83.42, pct: 0.05, dec: 2, vol: 0.00018, price: 83.42 },
  ];

  const priceNodes = $$('[data-ticker-price]');
  const changeNodes = $$('[data-ticker-change]');

  function formatTickerPrice(value, decimals) {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function tickTicker() {
    if (document.hidden) return;
    TICKERS.forEach((item, index) => {
      const prevClose = item.base / (1 + item.pct / 100);
      item.price *= 1 + (Math.random() - 0.5) * 2 * item.vol;
      item.price += (item.base - item.price) * 0.06;
      const pct = (item.price / prevClose - 1) * 100;
      const priceNode = priceNodes.find((node) => Number(node.dataset.tickerPrice) === index);
      const changeNode = changeNodes.find((node) => Number(node.dataset.tickerChange) === index);
      if (priceNode) priceNode.textContent = formatTickerPrice(item.price, item.dec);
      if (changeNode) {
        const up = pct >= 0;
        changeNode.textContent = `${up ? '▲' : '▼'} ${Math.abs(pct).toFixed(2)}%`;
        changeNode.classList.toggle('up', up);
        changeNode.classList.toggle('down', !up);
      }
    });
  }

  if (priceNodes.length && changeNodes.length) {
    window.setInterval(tickTicker, 3200);
  }

  /* ------------------------------ Programs: render, filter, actions ------------------------------ */

  const programGrid = $('#program-grid');
  const programCount = $('#program-count');
  const filterButtons = $$('[data-filter]');

  function programCardHtml(program) {
    const cardClass = program.featured ? 'program-card program-card--featured' : 'program-card';
    const buttonClass = program.featured ? 'btn btn--gold' : 'btn btn--dark';
    const buttonLabel = program.featured ? 'Enquire about this track' : 'Enquire now';
    const chips = program.chips
      .map((chip) => `<span class="chip chip--soft">${escapeHtml(chip)}</span>`)
      .join('');

    return `
      <article class="${cardClass}" data-category="${program.category}" data-program-card="${program.id}">
        <div class="program-card__top">
          <span class="badge ${program.badgeClass}">${escapeHtml(program.badge)}</span>
          <span class="program-card__num" aria-hidden="true">${program.num}</span>
        </div>
        <div class="program-card__body">
          <h3 class="program-card__title">${program.title}</h3>
          <p class="program-card__tagline">${escapeHtml(program.tagline)}</p>
          <div class="program-card__chips">${chips}</div>
          <div class="program-card__meta">
            <div>${icon('clock')} <span>${escapeHtml(program.duration)}</span></div>
            <div>${icon('video')} <span>${escapeHtml(program.mode)}</span></div>
            <div>${icon('layers')} <span>${escapeHtml(program.level)}</span></div>
          </div>
          <p class="program-card__fee">Fee <strong>On request</strong> · indicative preview</p>
          <div class="program-card__actions">
            <button class="${buttonClass}" type="button" data-program-enquire="${program.id}" aria-label="Enquire about ${escapeHtml(program.plainTitle)}">
              ${buttonLabel}
              ${icon('arrow')}
            </button>
            <button class="program-card__details" type="button" data-program-details="${program.id}" aria-label="View details for ${escapeHtml(program.plainTitle)}">
              Details
              ${icon('arrow-up-right')}
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderPrograms() {
    if (!programGrid) return;
    programGrid.innerHTML = PROGRAMS.map(programCardHtml).join('');
  }

  function setProgramFilter(filter) {
    if (!programGrid) return;
    let shown = 0;
    $$('[data-program-card]', programGrid).forEach((card) => {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.hidden = !matches;
      if (matches) shown += 1;
    });
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === filter;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    programGrid.classList.toggle('is-filtered', filter !== 'all');
    if (programCount) {
      programCount.textContent = `Showing ${shown} of ${PROGRAMS.length} tracks`;
    }
  }

  renderPrograms();

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setProgramFilter(button.dataset.filter || 'all'));
  });

  /* ------------------------------ Modal system ------------------------------ */

  const modal = $('#modal');
  const modalDialog = modal ? $('.modal__dialog', modal) : null;
  const modalContent = $('#modal-content');
  let modalTrigger = null;

  function openModal(html, trigger) {
    if (!modal || !modalContent) return;
    modalTrigger = trigger || document.activeElement;
    closeNav();
    modalContent.innerHTML = html;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (modalDialog) modalDialog.scrollTop = 0;
    const closeButton = $('.modal__close', modal);
    if (closeButton) {
      closeButton.focus({ preventScroll: true });
      if (!modal.contains(document.activeElement)) {
        // Fallback if a visibility transition is still in flight: move focus as soon as it lands.
        window.setTimeout(() => {
          if (modal.classList.contains('is-open') && !modal.contains(document.activeElement)) {
            closeButton.focus({ preventScroll: true });
          }
        }, 60);
      }
    }
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    const trigger = modalTrigger;
    modalTrigger = null;
    window.setTimeout(() => {
      if (!modal.classList.contains('is-open') && modalContent) modalContent.innerHTML = '';
    }, 260);
    if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
  }

  function programModalHtml(program) {
    const outcomes = program.outcomes
      .map((item) => `<li><span>${icon('check')}</span><span>${escapeHtml(item)}</span></li>`)
      .join('');
    const modules = program.modules
      .map(
        (module, index) => `
          <li>
            <span aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
            <div>
              <strong>${escapeHtml(module.title)}</strong>
              <small>${escapeHtml(module.detail)}</small>
            </div>
          </li>`
      )
      .join('');
    const chips = program.chips.map((chip) => `<span class="badge badge--ink-glass">${escapeHtml(chip)}</span>`).join('');

    return `
      <div class="pm">
        <div class="pm__hero">
          <div class="pm__badges">
            <span class="badge badge--gold">${escapeHtml(program.badge)}</span>
            ${chips}
          </div>
          <h2 class="pm__title" id="modal-title">${program.title}</h2>
          <p class="pm__lead">${escapeHtml(program.lead)}</p>
        </div>
        <div class="pm__body">
          <div class="pm__facts">
            <div><span>Duration</span><strong>${escapeHtml(program.duration)}</strong></div>
            <div><span>Mode</span><strong>${escapeHtml(program.mode)}</strong></div>
            <div><span>Level</span><strong>${escapeHtml(program.level)}</strong></div>
            <div><span>Fee</span><strong>${escapeHtml(program.fee)}</strong></div>
          </div>

          <div class="pm__section">
            <h4>What you’ll be able to do</h4>
            <ul class="pm__outcomes">${outcomes}</ul>
          </div>

          <div class="pm__section">
            <h4>Indicative curriculum</h4>
            <ol class="pm__modules">${modules}</ol>
          </div>

          <div class="pm__section">
            <h4>How it is delivered</h4>
            <div class="pm__mode">
              <div>
                <span>Format</span>
                <strong>${escapeHtml(program.delivery)}</strong>
              </div>
              <div>
                <span>Fee &amp; next batch</span>
                <strong>Fee on request. Batch dates, faculty and final curriculum will be shared by the admissions team once confirmed.</strong>
              </div>
            </div>
          </div>

          <div class="pm__foot">
            <p class="pm__foot-note">${icon('info')} Sample program outline for preview. Modules, duration and outcomes are indicative and subject to change.</p>
            <button class="btn btn--gold" type="button" data-modal-enquire="${program.id}">
              Enquire about this track
              ${icon('arrow')}
            </button>
          </div>
        </div>
      </div>`;
  }

  function openProgramModal(id, trigger) {
    const program = programById(id);
    if (!program) return;
    openModal(programModalHtml(program), trigger);
  }

  function articleModalHtml(article) {
    const body = article.body
      .map((block) => {
        if (block.h) return `<h4>${escapeHtml(block.h)}</h4>`;
        if (block.callout) return `<p class="am__callout">${escapeHtml(block.callout)}</p>`;
        return `<p>${escapeHtml(block.p)}</p>`;
      })
      .join('');

    return `
      <article class="am">
        <div class="am__media">
          <img src="${article.image}" alt="${escapeHtml(article.imageAlt)}" width="1600" height="1067">
          <span class="badge badge--paper">${escapeHtml(article.category)}</span>
        </div>
        <div class="am__body">
          <div class="am__meta">
            <span>Sample article</span><i aria-hidden="true"></i><span>${escapeHtml(article.read)}</span><i aria-hidden="true"></i><span>Preview edition</span>
          </div>
          <h2 class="am__title" id="modal-title">${escapeHtml(article.title)}</h2>
          <p class="am__standfirst">${escapeHtml(article.standfirst)}</p>
          <div class="am__text">${body}</div>
          <div class="am__foot">
            <p>${icon('info')} This is illustrative sample commentary for the preview website. It is educational only and not investment advice.</p>
            <button class="btn btn--dark" type="button" data-modal-demo>
              Book a free demo class
              ${icon('arrow')}
            </button>
          </div>
        </div>
      </article>`;
  }

  function openArticleModal(id, trigger) {
    const article = ARTICLES[id];
    if (!article) return;
    openModal(articleModalHtml(article), trigger);
  }

  function legalModalHtml(legal) {
    const sections = legal.sections
      .map((section) => `<h4>${escapeHtml(section.h)}</h4><p>${escapeHtml(section.p)}</p>`)
      .join('');
    return `
      <div class="lg__body">
        <h3 id="modal-title">${escapeHtml(legal.title)}</h3>
        <p class="lg__updated">${escapeHtml(legal.updated)}</p>
        ${sections}
      </div>`;
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target.closest('[data-modal-close]')) {
        closeModal();
        return;
      }
      const enquireButton = event.target.closest('[data-modal-enquire]');
      if (enquireButton) {
        const program = programById(enquireButton.dataset.modalEnquire);
        closeModal();
        prepareForm(program ? program.plainTitle : null);
        return;
      }
      if (event.target.closest('[data-modal-demo]')) {
        closeModal();
        prepareForm('Free demo class', { focusName: true });
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (modal && modal.classList.contains('is-open')) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (nav && nav.classList.contains('is-open')) {
        event.preventDefault();
        closeNav(true);
      }
      return;
    }

    if (event.key === 'Tab' && modal && modal.classList.contains('is-open')) {
      const focusable = $$(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        modal
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) {
        event.preventDefault();
        if (modalDialog) modalDialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === modalDialog || !modal.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (event.key === 'Tab' && nav && nav.classList.contains('is-open') && window.innerWidth <= 960) {
      const focusable = [navToggle].concat($$('a[href], button:not([disabled])', nav)).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* Delegated triggers for program cards, articles, footer program links, legal links */

  document.addEventListener('click', (event) => {
    const detailsButton = event.target.closest('[data-program-details]');
    if (detailsButton) {
      openProgramModal(detailsButton.dataset.programDetails, detailsButton);
      return;
    }

    const openProgramButton = event.target.closest('[data-open-program]');
    if (openProgramButton) {
      openProgramModal(openProgramButton.dataset.openProgram, openProgramButton);
      return;
    }

    const enquireButton = event.target.closest('[data-program-enquire]');
    if (enquireButton) {
      const program = programById(enquireButton.dataset.programEnquire);
      prepareForm(program ? program.plainTitle : null);
      return;
    }

    const articleButton = event.target.closest('[data-article]');
    if (articleButton) {
      openArticleModal(articleButton.dataset.article, articleButton);
      return;
    }

    const legalButton = event.target.closest('[data-legal]');
    if (legalButton) {
      const legal = LEGAL[legalButton.dataset.legal];
      if (legal) openModal(legalModalHtml(legal), legalButton);
      return;
    }

    const demoTrigger = event.target.closest('[data-open-demo]');
    if (demoTrigger) {
      event.preventDefault();
      closeNav();
      prepareForm('Free demo class', { focusName: true });
    }
  });

  /* ------------------------------ Insights: clickable cards ------------------------------ */

  $$('[data-article-card]').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, a')) return;
      openArticleModal(card.dataset.articleCard, card.querySelector('[data-article]') || card);
    });
  });

  /* ------------------------------ Risk Lab calculator ------------------------------ */

  const CURRENCIES = {
    INR: { symbol: '₹', locale: 'en-IN' },
    USD: { symbol: '$', locale: 'en-US' },
    AED: { symbol: 'AED ', locale: 'en-US' },
    QAR: { symbol: 'QAR ', locale: 'en-US' },
  };

  const CALC_DEFAULTS = {
    direction: 'long',
    currency: 'INR',
    account: '500000',
    entry: '100',
    stop: '96',
    target: '110',
    risk: '1',
  };

  const calc = {
    directionButtons: $$('[data-direction]'),
    currency: $('#calc-currency'),
    account: $('#calc-account'),
    entry: $('#calc-entry'),
    stop: $('#calc-stop'),
    target: $('#calc-target'),
    risk: $('#calc-risk'),
    riskOut: $('#calc-risk-out'),
    symbols: $$('[data-currency-symbol]'),
    outRisk: $('[data-out="risk"]'),
    outRiskSub: $('[data-out="risk-sub"]'),
    outSize: $('[data-out="size"]'),
    outReward: $('[data-out="reward"]'),
    outRr: $('[data-out="rr"]'),
    outMsg: $('[data-out="msg"]'),
    bars: $$('[data-bar]'),
    barWrap: $('.calc-bar'),
    reset: $('[data-calc-reset]'),
  };

  const calcState = { direction: CALC_DEFAULTS.direction, currency: CALC_DEFAULTS.currency };

  function money(value, currency) {
    const info = CURRENCIES[currency] || CURRENCIES.INR;
    const formatted = Math.abs(value).toLocaleString(info.locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return `${value < 0 ? '−' : ''}${info.symbol}${formatted}`;
  }

  function calcError(field, message) {
    const input = calc[field];
    const error = $(`#calc-${field}-err`);
    if (!input || !error) return;
    error.textContent = message;
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function setRiskSliderFill() {
    if (!calc.risk) return;
    const min = Number(calc.risk.min);
    const max = Number(calc.risk.max);
    const value = Number(calc.risk.value);
    const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
    calc.risk.style.setProperty('--fill', `${percent}%`);
  }

  function resetCalcResult(message) {
    if (calc.outRisk) calc.outRisk.textContent = '—';
    if (calc.outRiskSub) calc.outRiskSub.textContent = message || 'Enter valid values to see your plan.';
    if (calc.outSize) calc.outSize.textContent = '—';
    if (calc.outReward) calc.outReward.textContent = '—';
    if (calc.outRr) calc.outRr.textContent = '—';
    if (calc.outMsg) {
      calc.outMsg.hidden = true;
      calc.outMsg.textContent = '';
      calc.outMsg.className = 'calc-results__msg';
    }
    if (calc.barWrap) calc.barWrap.classList.remove('is-negative');
  }

  function updateCalculator() {
    if (!calc.account || !calc.entry || !calc.stop || !calc.target || !calc.risk) return;

    const currency = calcState.currency;
    const isLong = calcState.direction === 'long';
    const account = Number(calc.account.value);
    const entry = Number(calc.entry.value);
    const stop = Number(calc.stop.value);
    const target = Number(calc.target.value);
    const riskPct = Number(calc.risk.value);

    if (calc.riskOut) calc.riskOut.textContent = `${riskPct.toFixed(2)}%`;
    setRiskSliderFill();

    let valid = true;

    const accountError =
      calc.account.value.trim() === '' || !Number.isFinite(account) || account <= 0
        ? 'Enter an account size greater than 0.'
        : '';
    calcError('account', accountError);
    if (accountError) valid = false;

    const entryError =
      calc.entry.value.trim() === '' || !Number.isFinite(entry) || entry <= 0 ? 'Enter an entry price greater than 0.' : '';
    calcError('entry', entryError);
    if (entryError) valid = false;

    let stopError = '';
    if (calc.stop.value.trim() === '' || !Number.isFinite(stop) || stop <= 0) {
      stopError = 'Enter a stop-loss price greater than 0.';
    } else if (!entryError && isLong && stop >= entry) {
      stopError = `For a long trade, the stop loss must be below the entry price (${money(entry, currency)}).`;
    } else if (!entryError && !isLong && stop <= entry) {
      stopError = `For a short trade, the stop loss must be above the entry price (${money(entry, currency)}).`;
    }
    calcError('stop', stopError);
    if (stopError) valid = false;

    let targetError = '';
    if (calc.target.value.trim() === '' || !Number.isFinite(target) || target <= 0) {
      targetError = 'Enter a target price greater than 0.';
    } else if (!entryError && isLong && target <= entry) {
      targetError = `For a long trade, the target must be above the entry price (${money(entry, currency)}).`;
    } else if (!entryError && !isLong && target >= entry) {
      targetError = `For a short trade, the target must be below the entry price (${money(entry, currency)}).`;
    }
    calcError('target', targetError);
    if (targetError) valid = false;

    if (!valid) {
      resetCalcResult('Fix the highlighted inputs to see position size and reward.');
      return;
    }

    const riskAmount = account * (riskPct / 100);
    const riskPerUnit = Math.abs(entry - stop);
    const rewardPerUnit = Math.abs(target - entry);
    const units = riskAmount / riskPerUnit;
    const rewardAmount = units * rewardPerUnit;
    const rr = rewardAmount / riskAmount;

    const unitsText =
      units >= 100
        ? units.toLocaleString('en-US', { maximumFractionDigits: 2 })
        : units.toLocaleString('en-US', { maximumFractionDigits: 4 });

    if (calc.outRisk) calc.outRisk.textContent = money(riskAmount, currency);
    if (calc.outRiskSub) calc.outRiskSub.textContent = `${riskPct.toFixed(2)}% of ${/^[AEIOU]/.test(currency) ? 'an' : 'a'} ${money(account, currency)} account`;
    if (calc.outSize) calc.outSize.textContent = `${unitsText} units`;
    if (calc.outReward) calc.outReward.textContent = money(rewardAmount, currency);
    if (calc.outRr) calc.outRr.textContent = `1 : ${rr.toFixed(2)}`;

    if (calc.bars.length === 2) {
      const growth = Math.max(0.15, Math.min(rr, 8));
      calc.bars[0].style.flexGrow = '1';
      calc.bars[1].style.flexGrow = String(growth);
    }
    if (calc.barWrap) calc.barWrap.classList.toggle('is-negative', rr < 1);

    if (calc.outMsg) {
      let message = '';
      let tone = '';
      if (rr < 1) {
        message = `Reward is smaller than the risk on this plan (1 : ${rr.toFixed(2)}). Many process-driven traders look for at least 1.5× to 2× reward for every 1× risked.`;
        tone = 'is-warn';
      } else if (rr < 1.5) {
        message = `Your reward is ${rr.toFixed(2)}× the risk. That can work, but it needs a higher win rate — aim for at least 1.5× to 2× reward per unit of risk where your plan allows.`;
        tone = '';
      } else if (rr < 2) {
        message = `A positive plan: reward is ${rr.toFixed(2)}× the risk. Check that the target is realistic on the chart, not just on the calculator.`;
        tone = '';
      } else {
        message = `Reward is ${rr.toFixed(2)}× the risk — a risk-defined plan. A good reward-to-risk ratio does not guarantee the target will be reached.`;
        tone = 'is-good';
      }
      calc.outMsg.textContent = message;
      calc.outMsg.className = `calc-results__msg ${tone}`.trim();
      calc.outMsg.hidden = false;
    }
  }

  function setDirection(direction) {
    calcState.direction = direction;
    calc.directionButtons.forEach((button) => {
      const isActive = button.dataset.direction === direction;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    updateCalculator();
  }

  function setCurrency(currency) {
    calcState.currency = CURRENCIES[currency] ? currency : 'INR';
    if (calc.currency) calc.currency.value = calcState.currency;
    const info = CURRENCIES[calcState.currency];
    calc.symbols.forEach((symbol) => {
      symbol.textContent = info.symbol.trim();
    });
    updateCalculator();
  }

  function resetCalculator() {
    if (!calc.account) return;
    calc.directionButtons.forEach((button) => {
      const isActive = button.dataset.direction === CALC_DEFAULTS.direction;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    calcState.direction = CALC_DEFAULTS.direction;
    calc.account.value = CALC_DEFAULTS.account;
    calc.entry.value = CALC_DEFAULTS.entry;
    calc.stop.value = CALC_DEFAULTS.stop;
    calc.target.value = CALC_DEFAULTS.target;
    calc.risk.value = CALC_DEFAULTS.risk;
    if (calc.currency) calc.currency.value = CALC_DEFAULTS.currency;
    calcState.currency = CALC_DEFAULTS.currency;
    const info = CURRENCIES[calcState.currency];
    calc.symbols.forEach((symbol) => {
      symbol.textContent = info.symbol.trim();
    });
    updateCalculator();
  }

  if (calc.account) {
    calc.directionButtons.forEach((button) => {
      button.addEventListener('click', () => setDirection(button.dataset.direction));
    });
    if (calc.currency) {
      calc.currency.addEventListener('change', () => setCurrency(calc.currency.value));
    }
    [calc.account, calc.entry, calc.stop, calc.target, calc.risk].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', updateCalculator);
      input.addEventListener('change', updateCalculator);
    });
    if (calc.reset) calc.reset.addEventListener('click', resetCalculator);
    updateCalculator();
  }

  /* ------------------------------ Stories carousel ------------------------------ */

  const storyRoot = $('[data-story]');
  const storyUi = {
    avatar: $('[data-story-avatar]'),
    name: $('[data-story-name]'),
    meta: $('[data-story-meta]'),
    course: $('[data-story-course]'),
    quote: $('[data-story-quote]'),
    dots: $('[data-story-dots]'),
    count: $('[data-story-count]'),
    prev: $('[data-story-prev]'),
    next: $('[data-story-next]'),
  };

  let storyIndex = 0;
  let storyTimer = null;
  let storyPaused = false;

  function buildStoryDots() {
    if (!storyUi.dots) return;
    storyUi.dots.innerHTML = STORIES.map(
      (story, index) =>
        `<button class="story__dot" type="button" data-story-dot="${index}" aria-label="Show sample review ${index + 1}: ${escapeHtml(story.name)}" aria-current="false"></button>`
    ).join('');
  }

  function showStory(index, animate) {
    if (!storyRoot) return;
    storyIndex = ((index % STORIES.length) + STORIES.length) % STORIES.length;
    const story = STORIES[storyIndex];
    if (storyUi.avatar) storyUi.avatar.textContent = story.initials;
    if (storyUi.name) storyUi.name.textContent = story.name;
    if (storyUi.meta) storyUi.meta.textContent = story.meta;
    if (storyUi.course) storyUi.course.textContent = story.course;
    if (storyUi.count) {
      storyUi.count.textContent = `${String(storyIndex + 1).padStart(2, '0')} / ${String(STORIES.length).padStart(2, '0')}`;
    }
    if (storyUi.quote) {
      const text = `“${story.quote}”`;
      storyUi.quote.classList.remove('is-switching');
      if (animate !== false && !reduceMotion) {
        void storyUi.quote.offsetWidth;
        storyUi.quote.textContent = text;
        storyUi.quote.classList.add('is-switching');
      } else {
        storyUi.quote.textContent = text;
      }
    }
    if (storyUi.dots) {
      $$('[data-story-dot]', storyUi.dots).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === storyIndex);
        dot.setAttribute('aria-current', i === storyIndex ? 'true' : 'false');
      });
    }
  }

  function restartStoryTimer() {
    window.clearInterval(storyTimer);
    storyTimer = null;
    if (!storyRoot || reduceMotion) return;
    storyTimer = window.setInterval(() => {
      if (storyPaused || document.hidden) return;
      // Pause while a keyboard user is focused inside the carousel (even if a focus event was missed).
      if (storyRoot.contains(document.activeElement)) return;
      if (modal && modal.classList.contains('is-open')) return;
      showStory(storyIndex + 1, true);
    }, 7500);
  }

  if (storyRoot) {
    buildStoryDots();
    showStory(0, false);
    restartStoryTimer();

    if (storyUi.prev) {
      storyUi.prev.addEventListener('click', () => {
        showStory(storyIndex - 1, true);
        restartStoryTimer();
      });
    }
    if (storyUi.next) {
      storyUi.next.addEventListener('click', () => {
        showStory(storyIndex + 1, true);
        restartStoryTimer();
      });
    }
    if (storyUi.dots) {
      storyUi.dots.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-story-dot]');
        if (!dot) return;
        showStory(Number(dot.dataset.storyDot), true);
        restartStoryTimer();
      });
    }

    storyRoot.addEventListener('mouseenter', () => {
      storyPaused = true;
    });
    storyRoot.addEventListener('mouseleave', () => {
      storyPaused = false;
    });
    storyRoot.addEventListener('focusin', () => {
      storyPaused = true;
    });
    storyRoot.addEventListener('focusout', (event) => {
      if (!storyRoot.contains(event.relatedTarget)) storyPaused = false;
    });
  }

  /* ------------------------------ FAQ accordion ------------------------------ */

  $$('.faq-item__q').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.closest('.faq-item');
      if (!item) return;
      const wasOpen = item.classList.contains('is-open');

      $$('.faq-item.is-open').forEach((openItem) => {
        if (openItem === item) return;
        openItem.classList.remove('is-open');
        const openButton = $('.faq-item__q', openItem);
        if (openButton) openButton.setAttribute('aria-expanded', 'false');
      });

      item.classList.toggle('is-open', !wasOpen);
      button.setAttribute('aria-expanded', wasOpen ? 'false' : 'true');
    });
  });

  /* ------------------------------ Newsletter (preview) ------------------------------ */

  const briefForm = $('#brief-form');
  if (briefForm) {
    const briefEmail = $('#brief-email', briefForm);
    const briefError = $('#brief-error', briefForm);
    const briefNote = $('#brief-status', briefForm);

    briefForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = briefEmail.value.trim();
      let message = '';
      if (!value) message = 'Please enter your email address to subscribe.';
      else if (!emailPattern.test(value)) message = 'That email address does not look right. Please check it and try again.';

      if (message) {
        briefError.textContent = message;
        briefError.hidden = false;
        briefEmail.setAttribute('aria-invalid', 'true');
        briefForm.classList.add('is-invalid');
        briefForm.classList.remove('is-success');
        briefEmail.focus();
        return;
      }

      briefError.hidden = true;
      briefError.textContent = '';
      briefEmail.setAttribute('aria-invalid', 'false');
      briefForm.classList.remove('is-invalid');
      briefForm.classList.add('is-success');
      if (briefNote) {
        briefNote.textContent = 'You’re on the preview list — saved in this browser only. No email has been sent.';
      }
      try {
        window.localStorage.setItem('finrock_demo_brief', JSON.stringify({ email: value, at: new Date().toISOString() }));
      } catch (error) {
        /* storage may be unavailable; preview continues */
      }
      showToast('Preview signup saved in this browser');
    });

    briefEmail.addEventListener('input', () => {
      if (!briefForm.classList.contains('is-invalid')) return;
      briefForm.classList.remove('is-invalid');
      briefError.hidden = true;
      briefError.textContent = '';
      briefEmail.setAttribute('aria-invalid', 'false');
    });
  }

  /* ------------------------------ Admissions 3-step form ------------------------------ */

  const admissionForm = $('#admission-form');
  const formSuccess = $('#af-success');

  const FIELDS = {
    name: {
      el: '#af-name',
      err: '#af-name-err',
      validate: (value) => (value.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'),
    },
    email: {
      el: '#af-email',
      err: '#af-email-err',
      validate: (value) =>
        emailPattern.test(value.trim()) ? '' : 'Please enter a valid email address, e.g. you@example.com.',
    },
    phone: {
      el: '#af-phone',
      err: '#af-phone-err',
      validate: (value) => {
        const trimmed = value.trim();
        const digits = trimmed.replace(/\D/g, '');
        if (!/^[+\d\s().-]+$/.test(trimmed) || digits.length < 7 || digits.length > 15) {
          return 'Enter a valid phone number with 7–15 digits, including your country code.';
        }
        return '';
      },
    },
    country: {
      el: '#af-country',
      err: '#af-country-err',
      validate: (value) => (value ? '' : 'Please select where you are based.'),
    },
    program: {
      el: '#af-program',
      err: '#af-program-err',
      validate: (value) => (value ? '' : 'Please choose a program or the free demo class.'),
    },
  };

  const af = {
    name: $('#af-name'),
    email: $('#af-email'),
    phone: $('#af-phone'),
    country: $('#af-country'),
    program: $('#af-program'),
    message: $('#af-message'),
    consent: $('#af-consent'),
    panels: $$('[data-step-panel]'),
    progressBar: $('[data-progress-bar]'),
    progressSteps: $$('[data-progress-step]'),
    back: $('[data-step-back]'),
    next: $('[data-step-next]'),
    submit: $('[data-step-submit]'),
    review: $('#af-review'),
    backToTop: null,
    successName: $('[data-success-name]'),
    successRef: $('[data-success-ref]'),
    successSummary: $('[data-success-summary]'),
    resetButton: $('[data-form-reset]'),
  };

  let formStep = 1;

  function fieldByKey(key) {
    return FIELDS[key] ? $(FIELDS[key].el) : null;
  }

  function setFormFieldError(key, message) {
    const def = FIELDS[key];
    if (!def) return;
    const input = $(def.el);
    const error = $(def.err);
    if (!input || !error) return;
    error.textContent = message;
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function setExperienceError(message) {
    const error = $('#af-experience-err');
    const grid = $('.choice-grid');
    if (error) error.textContent = message;
    if (grid) grid.classList.toggle('is-invalid', Boolean(message));
  }

  function setConsentError(message) {
    const error = $('#af-consent-err');
    const label = $('.af-consent');
    if (error) error.textContent = message;
    if (label) label.classList.toggle('is-invalid', Boolean(message));
    if (af.consent) af.consent.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateFormStep(step) {
    let valid = true;
    let firstInvalid = null;

    const checkField = (key) => {
      const def = FIELDS[key];
      const input = $(def.el);
      if (!def || !input) return;
      const message = def.validate(input.value);
      setFormFieldError(key, message);
      if (message) {
        valid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    };

    if (step === 1) {
      ['name', 'email', 'phone', 'country'].forEach(checkField);
    } else if (step === 2) {
      checkField('program');
      const experience = $('input[name="experience"]:checked');
      if (!experience) {
        setExperienceError('Please select your experience level.');
        valid = false;
        if (!firstInvalid) firstInvalid = $('input[name="experience"]');
      } else {
        setExperienceError('');
      }
    } else if (step === 3) {
      if (!af.consent || !af.consent.checked) {
        setConsentError('Please confirm you agree to be contacted so we can review your enquiry.');
        valid = false;
        if (!firstInvalid) firstInvalid = af.consent;
      } else {
        setConsentError('');
      }
    }

    if (firstInvalid) {
      const focusTarget = firstInvalid.type === 'radio' ? $('input[name="experience"]', admissionForm) || firstInvalid : firstInvalid;
      focusTarget.focus({ preventScroll: false });
    }
    return valid;
  }

  function collectFormData() {
    const experience = $('input[name="experience"]:checked');
    return {
      name: af.name ? af.name.value.trim() : '',
      email: af.email ? af.email.value.trim() : '',
      phone: af.phone ? af.phone.value.trim() : '',
      country: af.country ? af.country.value : '',
      program: af.program ? af.program.value : '',
      experience: experience ? experience.value : '',
      message: af.message ? af.message.value.trim() : '',
    };
  }

  function renderFormReview() {
    if (!af.review) return;
    const data = collectFormData();
    const rows = [
      ['Name', data.name],
      ['Email', data.email],
      ['Phone / WhatsApp', data.phone],
      ['Based in', data.country],
      ['Interested in', data.program],
      ['Experience', data.experience],
    ];
    if (data.message) rows.push(['Notes', data.message]);
    af.review.innerHTML = rows
      .map(([label, value]) => `<div class="af-review__row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || '—')}</strong></div>`)
      .join('');
  }

  function goToFormStep(step, moveFocus) {
    formStep = step;
    af.panels.forEach((panel) => {
      const isActive = Number(panel.dataset.stepPanel) === step;
      panel.hidden = !isActive;
      panel.classList.toggle('is-active', isActive);
    });
    if (af.progressBar) af.progressBar.style.width = `${(step / 3) * 100}%`;
    af.progressSteps.forEach((item) => {
      const itemStep = Number(item.dataset.progressStep);
      item.classList.toggle('is-active', itemStep === step);
      item.classList.toggle('is-done', itemStep < step);
      if (itemStep === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    if (af.back) af.back.hidden = step === 1;
    if (af.next) af.next.hidden = step === 3;
    if (af.submit) af.submit.hidden = step !== 3;
    if (step === 3) renderFormReview();

    if (moveFocus !== false) {
      let target = null;
      if (step === 1) target = af.name;
      else if (step === 2) target = af.program;
      else if (step === 3) target = af.consent;
      if (target) target.focus({ preventScroll: true });
    }
  }

  function handleFormSubmit() {
    const data = collectFormData();
    const reference = `FR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const lead = Object.assign({ ref: reference, createdAt: new Date().toISOString() }, data);
    let saved = false;

    try {
      const key = 'finrock_demo_leads';
      let leads = [];
      try {
        leads = JSON.parse(window.localStorage.getItem(key) || '[]');
      } catch (error) {
        leads = [];
      }
      if (!Array.isArray(leads)) leads = [];
      leads.unshift(lead);
      window.localStorage.setItem(key, JSON.stringify(leads.slice(0, 25)));
      saved = true;
    } catch (error) {
      saved = false;
    }

    if (admissionForm) admissionForm.hidden = true;
    if (!formSuccess) {
      showToast('Enquiry captured (demo preview)');
      return;
    }

    formSuccess.hidden = false;
    formSuccess.setAttribute('tabindex', '-1');
    if (af.successName) af.successName.textContent = data.name.split(/\s+/)[0] || 'there';
    if (af.successRef) af.successRef.textContent = reference;
    if (af.successSummary) {
      const items = [
        ['Reference', reference],
        ['Program', data.program],
        ['Based in', data.country],
        ['Experience', data.experience],
      ];
      af.successSummary.innerHTML = items
        .map(([label, value]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`)
        .join('');
    }

    formSuccess.focus({ preventScroll: true });
    formSuccess.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    showToast(saved ? 'Enquiry saved in this browser (demo only)' : 'Enquiry captured (demo preview)');
  }

  function resetAdmissionForm(focusName) {
    if (!admissionForm || !formSuccess) return;
    admissionForm.reset();
    Object.keys(FIELDS).forEach((key) => setFormFieldError(key, ''));
    setExperienceError('');
    setConsentError('');
    formSuccess.hidden = true;
    admissionForm.hidden = false;
    goToFormStep(1, false);
    if (focusName !== false && af.name) af.name.focus({ preventScroll: true });
  }

  function prepareForm(programName, options) {
    if (!admissionForm || !formSuccess) return;
    const settings = options || {};
    if (!formSuccess.hidden) resetAdmissionForm(false);

    const select = af.program;
    if (select && programName) {
      const exists = Array.from(select.options).some((option) => option.value === programName);
      if (exists) {
        select.value = programName;
        if (select.getAttribute('aria-invalid') === 'true') setFormFieldError('program', '');
        if (formStep === 3) renderFormReview();
      }
    }

    // On wide screens the intro and form card sit side by side, so the section top works.
    // On narrow screens the card stacks below the intro — scroll straight to the card so the
    // focused first field is actually visible.
    const isNarrow = window.matchMedia('(max-width: 960px)').matches;
    const scrollTarget = (isNarrow && $('.admission-card')) || $('#admissions');
    if (scrollTarget) scrollTarget.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });

    window.setTimeout(
      () => {
        if (!af.name || !select) return;
        if (formStep === 1) {
          if (settings.focusName || !af.name.value.trim()) {
            af.name.focus({ preventScroll: true });
          } else {
            select.focus({ preventScroll: true });
          }
        } else if (formStep === 2) {
          select.focus({ preventScroll: true });
        }
      },
      reduceMotion ? 60 : 620
    );
  }

  if (admissionForm && formSuccess) {
    goToFormStep(1, false);

    if (af.next) {
      af.next.addEventListener('click', () => {
        if (validateFormStep(formStep)) goToFormStep(formStep + 1, true);
      });
    }

    if (af.back) {
      af.back.addEventListener('click', () => {
        if (formStep > 1) goToFormStep(formStep - 1, true);
      });
    }

    admissionForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (formStep < 3) {
        if (validateFormStep(formStep)) goToFormStep(formStep + 1, true);
        return;
      }
      if (!validateFormStep(3)) return;
      handleFormSubmit();
    });

    admissionForm.addEventListener('input', (event) => {
      const target = event.target;
      const key = Object.keys(FIELDS).find((name) => fieldByKey(name) === target);
      if (key && target.getAttribute('aria-invalid') === 'true') {
        setFormFieldError(key, FIELDS[key].validate(target.value));
      }
    });

    admissionForm.addEventListener('change', (event) => {
      const target = event.target;
      const key = Object.keys(FIELDS).find((name) => fieldByKey(name) === target);
      if (key && target.getAttribute('aria-invalid') === 'true') {
        setFormFieldError(key, FIELDS[key].validate(target.value));
      }
      if (target.name === 'experience' && target.checked) setExperienceError('');
      if (target === af.consent && target.checked) setConsentError('');
    });

    if (af.resetButton) {
      af.resetButton.addEventListener('click', () => {
        resetAdmissionForm(true);
        const card = $('.admission-card');
        if (card) card.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      });
    }
  }

  /* ------------------------------ Floating Telegram: keep footer actions clear ------------------------------ */

  const floatButton = $('[data-float]');
  const footerBottom = $('.footer__bottom');
  if (floatButton && footerBottom && 'IntersectionObserver' in window) {
    const floatObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          floatButton.classList.toggle('is-hidden', entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    floatObserver.observe(footerBottom);
  }

  /* ------------------------------ Footer year + initial paint ------------------------------ */

  $$('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  updateScrollUI();
})();
