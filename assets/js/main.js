/* ==========================================================================
   BUSHRA SHAHID — 3D PORTFOLIO ENGINE (jQuery + vanilla JS)
   1. Header + reveal         5. Core focus spotlight
   2. Hero 3D stage           6. Skill bubbles (physics)
   3. Scroll tilt (3D flow)   7. Journey dial
   4. Work coverflow          8. Copy + contact form
   ========================================================================== */

$(function () {
  "use strict";

  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $window = $(window);
  const $header = $("#topHeader");
  const isNarrow = () => window.innerWidth < 768;

  /* -------------------- 1. HEADER + REVEAL -------------------- */
  const lightSections = $("[data-theme='light']").toArray();

  function updateHeader() {
    const y = window.scrollY;
    $header.toggleClass("scrolled", y > 24);
    let overLight = false;
    for (const el of lightSections) {
      const r = el.getBoundingClientRect();
      if (r.top <= 48 && r.bottom >= 48) { overLight = true; break; }
    }
    $header.toggleClass("on-light", overLight);
  }

  // Close the mobile menu after choosing a link
  $("#navMenu .nav-link").on("click", function () {
    const el = document.getElementById("navMenu");
    if (el.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(el).hide();
  });

  if ("IntersectionObserver" in window) {
    const revealIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); revealIO.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    $(".reveal-up").each(function () { revealIO.observe(this); });
  } else {
    $(".reveal-up").addClass("in-view");
  }

  /* -------------------- 2. HERO 3D STAGE -------------------- */
  const stage = document.getElementById("heroStage");
  const hero = document.getElementById("hero");

  $(".layer").each(function () { this.style.setProperty("--d", this.dataset.depth || 0); });

  // Starfield
  (function () {
    const c = document.getElementById("starfield");
    if (!c) return;
    const x = c.getContext("2d");
    let w, h, pts = [], vis = true;
    function size() {
      const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = r.width * d; h = c.height = r.height * d;
      pts = Array.from({ length: Math.round(r.width / 12) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.3 + 0.3) * d,
        p: Math.random() * 6.28, s: Math.random() * 0.02 + 0.005
      }));
    }
    function draw() {
      x.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.p += p.s;
        x.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(p.p));
        x.fillStyle = "#f0dfc4";
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.28); x.fill();
      }
      if (!RM && vis) requestAnimationFrame(draw);
    }
    size(); draw();
    $window.on("resize", () => { size(); if (RM) draw(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis && !RM) draw(); }).observe(c);
    }
  })();

  // Pointer parallax (desktop)
  let tx = 0, ty = 0, cx = 0, cy = 0, easing = false;
  function easeStage() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    stage.style.setProperty("--mx", cx.toFixed(3));
    stage.style.setProperty("--my", cy.toFixed(3));
    if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) requestAnimationFrame(easeStage);
    else easing = false;
  }
  function kick() { if (!easing && !RM) { easing = true; requestAnimationFrame(easeStage); } }
  $(hero).on("pointermove", function (e) {
    if (isNarrow() || e.originalEvent.pointerType === "touch") return;
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    kick();
  }).on("pointerleave", function () { tx = 0; ty = 0; kick(); });

  /* -------------------- 3. SCROLL FLOW: 3D TILT + HERO DEPTH -------------------- */
  const tilts = $("[data-tilt]").toArray().map((s) => ({ s, p: s.querySelector(".plane") }));
  let ticking = false;

  function frame() {
    ticking = false;
    updateHeader();
    const vh = window.innerHeight;

    // hero depth scroll
    const hh = hero.offsetHeight || 1;
    stage.style.setProperty("--sp", Math.min(1, Math.max(0, window.scrollY / hh)).toFixed(3));

    if (RM) return;
    const k = isNarrow() ? 0.5 : 1;
    for (const { s, p } of tilts) {
      if (!p) continue;
      const r = s.getBoundingClientRect();
      const c = (r.top + Math.min(r.height, vh) / 2 - vh / 2) / vh;
      const t = Math.max(-1, Math.min(1, c));
      const rx = (t > 0 ? t * 14 : t * -6) * k;
      const z = -Math.abs(t) * 90 * k;
      p.style.transform = `rotateX(${rx.toFixed(2)}deg) translateZ(${z.toFixed(1)}px)`;
    }
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  $window.on("scroll resize", requestFrame);
  frame();

  /* -------------------- 4. ARCH FLIP + WORK COVERFLOW -------------------- */
  const $arch = $("#archCard");
  $arch.on("click keydown", function (e) {
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    $(this).toggleClass("is-flipped");
  });

  const workMeta = [
    { tag: "FEATURED", title: "Primary School Teacher", desc: "3 years at TCF Deena Munawar Mistry Campus: adapting complex ideas for diverse learners, keeping 100% INSET attendance, and earning a Certificate of Appreciation." },
    { tag: "ACADEMIC", title: "Bachelor of Software Engineering", desc: "2nd-year BSSE student (2023–Present) building a CS foundation across Programming Fundamentals, OOP, Data Structures & Algorithms and DBMS." },
    { tag: "CERTIFICATIONS", title: "Google AI & Agile Track", desc: "Completed Google via Coursera training in Prompting, Intro to AI and AI Productivity Tools, plus AI Fundamentals and Agile Project Management." },
    { tag: "TRAINING", title: "Web Development, Hunar Foundation", desc: "Hands-on responsive front-end training using HTML5, CSS3, JavaScript, Bootstrap and jQuery. In progress." },
    { tag: "RECOGNITION", title: "Nominated Best Annual Teacher", desc: "Nominated for the 2024–2025 Best Annual Teacher Award, and honoured with a Certificate of Appreciation for sincerity and commitment (May 2024)." }
  ];

  const $slides = $(".work-slide");
  const total = $slides.length;
  let wi = 0, workInView = false;

  $("#workDots").html(workMeta.map((_, i) => `<button type="button" class="work-dot" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`).join(""));

  function layoutWork() {
    const w = $slides[0].offsetWidth;
    const narrow = window.innerWidth < 992;
    $slides.each(function (k) {
      const d = k - wi, a = Math.abs(d);
      const x = d * w * (narrow ? 0.5 : 0.6) + (d === 0 ? 0 : Math.sign(d) * w * 0.18);
      const z = -a * (narrow ? 140 : 180);
      const ry = Math.max(-58, Math.min(58, -d * (narrow ? 38 : 44)));
      this.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${ry}deg)`;
      this.style.zIndex = 50 - a;
      this.style.opacity = a > (narrow ? 1 : 2) ? 0 : 1 - a * 0.12;
      this.style.pointerEvents = a > 2 ? "none" : "auto";
      this.style.filter = d === 0 ? "none" : `brightness(${Math.max(0.45, 0.85 - a * 0.12)})`;
      this.setAttribute("aria-hidden", d === 0 ? "false" : "true");
    });
    const m = workMeta[wi];
    $("#workCount").text(String(wi + 1).padStart(2, "0"));
    $("#workSlideTag").text(`${m.tag} · ${String(wi + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`);
    $("#workSlideTitle").text(m.title);
    $("#workSlideDesc").text(m.desc);
    $(".work-dot").removeClass("active").eq(wi).addClass("active");
  }
  function goWork(i) { wi = Math.max(0, Math.min(total - 1, i)); layoutWork(); }

  $("#workPrev").on("click", () => goWork(wi - 1));
  $("#workNext").on("click", () => goWork(wi + 1));
  $("#workDots").on("click", ".work-dot", function () { goWork(Number($(this).data("slide"))); });

  let wsx = null, wmoved = false;
  $slides.on("click", function () { if (!wmoved) goWork(Number($(this).data("index"))); });
  $("#workFlow").on("pointerdown", (e) => { wsx = e.clientX; wmoved = false; });
  $window.on("pointerup", (e) => {
    if (wsx === null) return;
    const dx = e.clientX - wsx;
    if (Math.abs(dx) > 45) { wmoved = true; goWork(wi + (dx < 0 ? 1 : -1)); }
    wsx = null; setTimeout(() => (wmoved = false), 60);
  });
  $(document).on("keydown", function (e) {
    if (!workInView || $(e.target).is("input, textarea, select")) return;
    if (e.key === "ArrowLeft") goWork(wi - 1);
    if (e.key === "ArrowRight") goWork(wi + 1);
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { workInView = e[0].isIntersecting; }, { threshold: 0.4 }).observe(document.getElementById("workFlow"));
  }
  $window.on("resize", layoutWork);
  layoutWork();

  /* -------------------- 5. CORE FOCUS SPOTLIGHT -------------------- */
  const coreFocusData = [
    {
      title: "OOP, DSA &<br />Database Systems",
      subtitle: "Structured thinking applied to core software foundations",
      date: "CURRENT SEMESTER · 2ND YEAR BSSE",
      desc: "Building engineering discipline through coursework in Object-Oriented Programming, Data Structures & Algorithms and Database Management Systems, after completing Programming Fundamentals.",
      badge: "BSSE · ACTIVE COURSEWORK",
      previewHeading: "Software Engineering Core",
      previewText: "Moving from foundational syntax toward scalable structure, data structures and relational schemas.",
      modules: [
        { tag: "COMPLETED", title: "Programming Fundamentals", sub: "Control flow, functions & logic" },
        { tag: "IN PROGRESS", title: "Object-Oriented (OOP)", sub: "Classes, inheritance & modularity" },
        { tag: "IN PROGRESS", title: "Data Structures (DSA)", sub: "Arrays, stacks, trees & complexity" },
        { tag: "IN PROGRESS", title: "Database Systems", sub: "ER modeling, SQL & queries" }
      ],
      modalBullets: [
        "Degree: Bachelor of Software Engineering (2023 – Present), currently in 2nd Year.",
        "Completed coursework: Programming Fundamentals.",
        "Current semester: Object-Oriented Programming (OOP), Data Structures & Algorithms (DSA), Database Management Systems (DBMS).",
        "Goal: an internship to apply academic concepts in a real engineering workflow."
      ]
    },
    {
      title: "Responsive Web<br />Engineering",
      subtitle: "Mobile-first UI craft with Bootstrap, jQuery & JavaScript",
      date: "HUNAR FOUNDATION · IN PROGRESS",
      desc: "Developing practical web skills at Hunar Foundation: semantic HTML5, responsive CSS3 layouts, Bootstrap grids and jQuery interactions.",
      badge: "WEB DEV · HUNAR FOUNDATION",
      previewHeading: "Front-End Craft & Responsiveness",
      previewText: "Designing interfaces that adapt across desktop, tablet and phone with clean semantic markup.",
      modules: [
        { tag: "MARKUP", title: "Semantic HTML5", sub: "Accessible, structured sections" },
        { tag: "STYLING", title: "CSS3 & Bootstrap 5", sub: "Responsive grids & 3D motion" },
        { tag: "SCRIPTING", title: "JavaScript & jQuery", sub: "Interactive DOM & validation" },
        { tag: "ICONS", title: "Font Awesome UI", sub: "Consistent visual affordances" }
      ],
      modalBullets: [
        "Training track: Web Development, Hunar Foundation (In Progress).",
        "Core stack: HTML5, CSS3, JavaScript, Bootstrap, jQuery and Font Awesome.",
        "Focus: clean responsive layouts, clear hierarchy and reliable browser behaviour."
      ]
    },
    {
      title: "Applied AI &<br />Prompt Engineering",
      subtitle: "Using modern AI tools for clarity and productivity",
      date: "GOOGLE VIA COURSERA · CERTIFICATIONS",
      desc: "Structured AI and prompting certifications from Google via Coursera: crafting precise prompts, checking AI output critically and working faster.",
      badge: "GOOGLE · COURSERA TRACK",
      previewHeading: "AI Productivity & Prompting",
      previewText: "Combining human judgment with structured prompt design and Agile delivery practices.",
      modules: [
        { tag: "AUG 2026", title: "Art of Prompting", sub: "Google via Coursera" },
        { tag: "FOUNDATION", title: "Introduction to AI", sub: "Google via Coursera" },
        { tag: "WORKFLOW", title: "AI Productivity Tools", sub: "Google via Coursera" },
        { tag: "DELIVERY", title: "Agile & AI Fundamentals", sub: "Coursera certifications" }
      ],
      modalBullets: [
        "Discover the Art of Prompting, Google via Coursera (Aug 2026).",
        "Introduction to AI, Google via Coursera.",
        "Maximize Your Productivity with AI Tools, Google via Coursera.",
        "Agile Project Management and AI Fundamentals, Coursera."
      ]
    },
    {
      title: "3 Years Teaching<br />&amp; Team Reliability",
      subtitle: "Communication, patience and classroom operations",
      date: "TCF KARACHI · 2022 – 2025",
      desc: "Three years as a Primary School Teacher at Deena Munawar Mistry Campus (Kolachi, Karachi): simplifying tough concepts, working with parents and administration, and earning recognition for sincerity.",
      badge: "TCF · PROFESSIONAL EXPERIENCE",
      previewHeading: "Transferable Engineering Strengths",
      previewText: "Teaching builds habits engineers value: clarity, patience, punctuality and ownership under deadlines.",
      modules: [
        { tag: "100% SCORE", title: "INSET Training 2024", sub: "Content & Pedagogy attendance" },
        { tag: "2024–2025", title: "Best Teacher Nominee", sub: "Performance & dedication" },
        { tag: "MAY 2024", title: "Appreciation Award", sub: "TCF core values & sincerity" },
        { tag: "SOFT SKILLS", title: "Team & Senior Alignment", sub: "Takes direction & delivers" }
      ],
      modalBullets: [
        "Role: Primary School Teacher (2022 – 2025, approx. 3 years), Deena Munawar Mistry Campus, Kolachi, Karachi.",
        "100% attendance in TCF's In-Service Training for Teachers (INSET), Content and Pedagogy, 2024.",
        "Nominated for the Best Annual Teacher Award (2024–2025) and received a Certificate of Appreciation (May 2024).",
        "Strengths: fast learner, hardworking, punctual, collaborative and reliable under deadlines."
      ]
    }
  ];

  function renderCore(idx) {
    const item = coreFocusData[idx];
    $("#coreTitle").html(item.title);
    $("#coreSubtitle").text(item.subtitle);
    $("#coreDate").text(item.date);
    $("#coreDesc").text(item.desc);
    $("#coreCardBadge").text(item.badge);
    $("#coreCounter").text(`${String(idx + 1).padStart(2, "0")} / 04`);
    $("#coreProgressFill").css("width", `${((idx + 1) / 4) * 100}%`);
    $(".core-tab").removeClass("active").eq(idx).addClass("active");
    const modules = item.modules.map((m) => `<div class="cream-module-box"><small>${m.tag}</small><strong>${m.title}</strong><span>${m.sub}</span></div>`).join("");
    $("#coreCardBody").html(`<h4>${item.previewHeading}</h4><p>${item.previewText}</p><div class="cream-module-grid">${modules}</div>`);
    $("#focusModalTag").text(item.badge);
    $("#focusModalTitle").html(item.title.replace("<br />", " "));
    $("#focusModalBody").html(`<p class="mb-3" style="color:var(--silver)">${item.subtitle}</p><ul class="ps-3 mb-0">${item.modalBullets.map((b) => `<li class="mb-2">${b}</li>`).join("")}</ul>`);
  }
  $(".core-tab").on("click", function () { renderCore(Number($(this).data("core"))); });
  renderCore(0);

  // 3D card tilt following the pointer
  const coreCard = document.getElementById("corePreviewCard");
  $("#coreStage").on("pointermove", function (e) {
    if (isNarrow() || RM || e.originalEvent.pointerType === "touch") return;
    const r = this.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    coreCard.style.transform = `rotateY(${-14 + nx * 12}deg) rotateX(${6 - ny * 10}deg)`;
  }).on("pointerleave", function () { coreCard.style.transform = ""; });

  /* -------------------- 6. SKILL BUBBLES (PHYSICS) -------------------- */
  const skillsData = [
    { label: "HTML5", cat: "tech", icon: "fa-brands fa-html5", tone: "bubble-navy", size: 88, detail: "Web Development at Hunar Foundation (in progress): semantic HTML5 markup." },
    { label: "CSS3", cat: "tech", icon: "fa-brands fa-css3-alt", tone: "bubble-sky", size: 86, detail: "Web Development at Hunar Foundation (in progress): responsive layouts and animation." },
    { label: "JavaScript", cat: "tech", icon: "fa-brands fa-js", tone: "bubble-ice", size: 96, detail: "Web Development at Hunar Foundation (in progress): interactive client-side logic." },
    { label: "Bootstrap", cat: "tech", icon: "fa-brands fa-bootstrap", tone: "bubble-white", size: 94, detail: "Responsive grids, modals, navbars and mobile-first components." },
    { label: "jQuery", cat: "tech", icon: "fa-solid fa-code", tone: "bubble-slate", size: 84, detail: "DOM manipulation, events and interactive UI state." },
    { label: "OOP", cat: "tech", icon: "fa-solid fa-cubes", tone: "bubble-navy", size: 84, detail: "BSSE current semester: Object-Oriented Programming principles." },
    { label: "DSA", cat: "tech", icon: "fa-solid fa-diagram-project", tone: "bubble-sky", size: 84, detail: "BSSE current semester: Data Structures & Algorithms." },
    { label: "DBMS", cat: "tech", icon: "fa-solid fa-database", tone: "bubble-ice", size: 86, detail: "BSSE current semester: Database Management Systems." },
    { label: "Prog. Fund.", cat: "tech", icon: "fa-solid fa-terminal", tone: "bubble-white", size: 94, detail: "Completed BSSE coursework: Programming Fundamentals." },
    { label: "Prompt Eng.", cat: "ai", icon: "fa-solid fa-wand-magic-sparkles", tone: "bubble-sky", size: 100, detail: "Google via Coursera: Discover the Art of Prompting." },
    { label: "AI Tools", cat: "ai", icon: "fa-solid fa-robot", tone: "bubble-navy", size: 88, detail: "Google Intro to AI, AI Fundamentals and Maximize Your Productivity with AI Tools." },
    { label: "Agile PM", cat: "ai", icon: "fa-solid fa-arrows-spin", tone: "bubble-slate", size: 88, detail: "Coursera certificate: Agile Project Management." },
    { label: "MS Word", cat: "ai", icon: "fa-regular fa-file-word", tone: "bubble-white", size: 86, detail: "Productivity tool: documents, reports and formatting." },
    { label: "MS Excel", cat: "ai", icon: "fa-regular fa-file-excel", tone: "bubble-ice", size: 86, detail: "Productivity tool: spreadsheets, tracking and organisation." },
    { label: "Comm.", cat: "soft", icon: "fa-regular fa-comments", tone: "bubble-sky", size: 86, detail: "3 years communicating clearly with students, parents and administration." },
    { label: "Teamwork", cat: "soft", icon: "fa-solid fa-users", tone: "bubble-navy", size: 90, detail: "Works well in a team and takes direction from seniors." },
    { label: "Time Mgmt", cat: "soft", icon: "fa-regular fa-clock", tone: "bubble-white", size: 92, detail: "Punctual, reliable and used to deadlines." },
    { label: "Problem Solving", cat: "soft", icon: "fa-regular fa-lightbulb", tone: "bubble-ice", size: 104, detail: "Breaking problems into simple, structured steps." },
    { label: "Adaptability", cat: "soft", icon: "fa-solid fa-seedling", tone: "bubble-slate", size: 98, detail: "A fast learner moving from teaching into software engineering." }
  ];

  const $arena = $("#skillsArena");
  let bubbles = [], dragged = null, dOffX = 0, dOffY = 0, lastX = 0, lastY = 0, raf = 0, arenaVisible = false, dropped = false;
  const cats = { tech: "CS & Web", ai: "AI & Tools", soft: "Strength" };

  function initBubbles() {
    $arena.empty(); bubbles = [];
    const width = $arena.width() || 800;
    const scale = width < 576 ? 0.74 : width < 992 ? 0.98 : 1.18;

    skillsData.forEach((item, i) => {
      const diameter = Math.round(item.size * scale), radius = diameter / 2;
      const $el = $(`<div class="skill-bubble ${item.tone}" data-cat="${item.cat}" style="width:${diameter}px;height:${diameter}px;font-size:${width < 576 ? 11 : 12.5}px"><i class="${item.icon}"></i><span>${item.label}</span></div>`);
      $arena.append($el);

      const cols = Math.max(3, Math.floor(width / (diameter * 0.9)));
      const col = i % cols, row = Math.floor(i / cols);
      const node = {
        el: $el[0], r: radius,
        x: Math.min(width - radius - 8, Math.max(radius + 8, (col + 0.5) * (width / cols) + (Math.random() * 20 - 10))),
        y: -radius - row * (diameter * 0.55) - Math.random() * 30,
        vx: (Math.random() - 0.5) * 2.2, vy: Math.random() * 1.5
      };

      $el.on("pointerdown", function (ev) {
        const oe = ev.originalEvent;
        $("#skillDetailBar").html(`<span><strong>${item.label}</strong> · ${item.detail}</span><span class="badge">${cats[item.cat]}</span>`);
        if (oe.pointerType === "touch") { node.vy = -9; node.vx = (Math.random() - 0.5) * 6; return; }
        ev.preventDefault();
        const rect = $arena[0].getBoundingClientRect();
        const px = ev.clientX - rect.left, py = ev.clientY - rect.top;
        dragged = node; dOffX = node.x - px; dOffY = node.y - py; lastX = px; lastY = py; node.vx = 0; node.vy = 0;
        try { this.setPointerCapture(ev.pointerId); } catch (_) {}
      });
      bubbles.push(node);
    });
  }

  $arena.on("pointermove", function (ev) {
    if (!dragged) return;
    const rect = $arena[0].getBoundingClientRect();
    const px = ev.clientX - rect.left, py = ev.clientY - rect.top;
    dragged.vx = (px - lastX) * 0.65; dragged.vy = (py - lastY) * 0.65;
    dragged.x = Math.max(dragged.r, Math.min(rect.width - dragged.r, px + dOffX));
    dragged.y = Math.max(dragged.r, Math.min(rect.height - dragged.r, py + dOffY));
    lastX = px; lastY = py;
  });
  $window.on("pointerup pointercancel", () => { dragged = null; });

  function step() {
    const w = $arena.width(), h = $arena.height();
    for (const b of bubbles) {
      if (b === dragged) continue;
      b.vy += 0.34; b.vx *= 0.992; b.vy *= 0.992;
      b.x += b.vx; b.y += b.vy;
      if (b.x - b.r < 4) { b.x = b.r + 4; b.vx = Math.abs(b.vx) * 0.45; }
      else if (b.x + b.r > w - 4) { b.x = w - b.r - 4; b.vx = -Math.abs(b.vx) * 0.45; }
      if (b.y + b.r > h - 6) { b.y = h - b.r - 6; b.vy = -Math.abs(b.vy) * 0.45; b.vx *= 0.94; if (Math.abs(b.vy) < 0.35) b.vy = 0; }
    }
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i], b = bubbles[j];
          const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.001, minD = a.r + b.r + 3;
          if (dist < minD) {
            const o = (minD - dist) * 0.5, nx = dx / dist, ny = dy / dist;
            if (a !== dragged) { a.x -= nx * o; a.y -= ny * o; }
            if (b !== dragged) { b.x += nx * o; b.y += ny * o; }
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              const im = rv * 0.52;
              if (a !== dragged) { a.vx += im * nx; a.vy += im * ny; }
              if (b !== dragged) { b.vx -= im * nx; b.vy -= im * ny; }
            }
          }
        }
      }
    }
    for (const b of bubbles) b.el.style.transform = `translate3d(${b.x - b.r}px,${b.y - b.r}px,0)`;
  }
  function loop() { if (!arenaVisible) { raf = 0; return; } step(); raf = requestAnimationFrame(loop); }
  function startLoop() { if (!raf) raf = requestAnimationFrame(loop); }

  function drop() {
    initBubbles();
    if (RM) { for (let s = 0; s < 400; s++) step(); }
    step(); startLoop();
  }
  initBubbles(); step();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => {
      arenaVisible = e[0].isIntersecting;
      if (arenaVisible && !dropped) { dropped = true; drop(); }
      else if (arenaVisible) startLoop();
    }, { threshold: 0.2 }).observe($arena[0]);
  } else { arenaVisible = true; drop(); }

  let lastW = $arena.width(), rt;
  $window.on("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      const w = $arena.width();
      if (Math.abs(w - lastW) > 40) { lastW = w; dropped = true; drop(); }
      else bubbles.forEach((b) => { b.x = Math.max(b.r + 4, Math.min(w - b.r - 4, b.x)); });
    }, 200);
  });

  $(".btn-stack-filter").on("click", function () {
    const f = $(this).data("filter");
    $(".btn-stack-filter").removeClass("active"); $(this).addClass("active");
    $(".skill-bubble").each(function () { $(this).toggleClass("dimmed", f !== "all" && $(this).data("cat") !== f); });
  });
  $("#resetBubbles").on("click", function () { dropped = true; drop(); $(".btn-stack-filter").removeClass("active").first().addClass("active"); });

  /* -------------------- 7. JOURNEY DIAL -------------------- */
  (function () {
    const NS = "http://www.w3.org/2000/svg", svg = document.getElementById("dialSvg");
    const cx0 = 250, cy0 = 250, R = 175, A0 = 135, SP = 270;
    const Y = [
      { y: "2022", s: "Started teaching", tag: "EXPERIENCE · 2022", t: "Primary School Teacher", p: "Started teaching primary students every day. I learned to adapt to different learning styles and to make complex ideas simple for young learners.", o: "Deena Munawar Mistry Campus, TCF, Kolachi, Karachi", chips: ["Daily lessons", "Classroom management", "Parent communication"] },
      { y: "2023", s: "Started university", tag: "EDUCATION · 2023", t: "Began BS Software Engineering", p: "Enrolled in the Bachelor of Software Engineering and completed Programming Fundamentals, while still teaching.", o: "Bachelor of Software Engineering", chips: ["Programming Fundamentals"] },
      { y: "2024", s: "Training year", tag: "RECOGNITION · 2024", t: "Trained and appreciated", p: "Kept 100% attendance in TCF's INSET (Content and Pedagogy). Received a Certificate of Appreciation in May 2024 for sincerity and commitment.", o: "The Citizens Foundation", chips: ["INSET 100%", "Certificate of Appreciation"] },
      { y: "2025", s: "Teaching, year 3", tag: "EXPERIENCE · 2025", t: "Nominated Best Annual Teacher", p: "Nominated for the 2024–2025 award after about three years of managing a classroom and working closely with parents and school administration.", o: "Deena Munawar Mistry Campus", chips: ["Best Teacher nominee 2024–25"] },
      { y: "2026", s: "Now", tag: "NOW", t: "Building toward software", p: "In second year, studying OOP, Data Structures & Algorithms and Databases. Finished Google's prompting course and learning web development with Hunar Foundation. Looking for an internship.", o: "Seeking an internship", chips: ["OOP", "DSA", "DBMS", "Art of Prompting", "Intro to AI", "AI Productivity", "Agile", "AI Fundamentals", "Web Dev (in progress)"] }
    ];

    const pt = (a, r) => { const t = (a * Math.PI) / 180; return [cx0 + r * Math.cos(t), cy0 + r * Math.sin(t)]; };
    const arc = (a0, a1, r) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };

    mk("path", { d: arc(A0, A0 + SP, R), fill: "none", stroke: "rgba(46, 26, 18, 0.22)", "stroke-width": 7, "stroke-linecap": "round" });
    const prog = mk("path", { fill: "none", stroke: "#2e1a12", "stroke-width": 7, "stroke-linecap": "round" });
    for (let k = 0; k <= 54; k++) {
      const a = A0 + (SP * k) / 54, [x0, y0] = pt(a, R + 16), [x1, y1] = pt(a, R + (k % 2 ? 22 : 26));
      mk("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: "#5a3418", "stroke-width": 1, opacity: 0.45 });
    }
    const labs = [];
    let cur = Y.length - 1, user = false, timer;

    Y.forEach((o, k) => {
      const a = A0 + (SP * k) / (Y.length - 1);
      const [x, y] = pt(a, R), [lx, ly] = pt(a, R + 54), [t0x, t0y] = pt(a, R + 16), [t1x, t1y] = pt(a, R + 34);
      mk("line", { x1: t0x, y1: t0y, x2: t1x, y2: t1y, stroke: "#2e1a12", "stroke-width": 1.5 });
      const d = mk("circle", { cx: x, cy: y, r: 8, fill: "#efd9b4", stroke: "#2e1a12", "stroke-width": 2, style: "cursor:pointer" });
      const l = mk("text", { x: lx, y: ly, "text-anchor": "middle", "dominant-baseline": "middle", class: "yr", tabindex: 0, role: "button", "aria-label": "Show " + o.y });
      l.textContent = o.y;
      [d, l].forEach((n) => n.addEventListener("click", () => { user = true; set(k); }));
      l.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); user = true; set(k); } });
      labs.push(l);
    });
    const knob = mk("circle", { r: 12, fill: "#2e1a12", stroke: "#fff", "stroke-width": 3 });

    function paint(k) {
      const a = A0 + (SP * k) / (Y.length - 1), [x, y] = pt(a, R);
      knob.setAttribute("cx", x); knob.setAttribute("cy", y);
      prog.setAttribute("d", k === 0 ? "" : arc(A0, a, R));
      labs.forEach((l, j) => l.classList.toggle("on", j === k));
      $("#dialYear").text(Y[k].y); $("#dialSub").text(Y[k].s);
    }
    function fill(k) {
      const o = Y[k];
      $("#jTag").text(o.tag); $("#jTitle").text(o.t); $("#jText").text(o.p); $("#jOrg").text(o.o);
      $("#jChips").html(o.chips.map((c) => `<span>${c}</span>`).join(""));
    }
    let inited = false;
    function set(k) {
      k = (k + Y.length) % Y.length;
      if (inited && k === cur) return;
      cur = k; paint(k);
      if (!inited || RM) { fill(k); inited = true; return; }
      const $s = $("#jSwap"); $s.addClass("out");
      setTimeout(() => { fill(k); $s.removeClass("out"); }, 300);
    }
    $("#jPrev").on("click", () => { user = true; set(cur - 1); });
    $("#jNext").on("click", () => { user = true; set(cur + 1); });
    set(cur);

    if ("IntersectionObserver" in window && !RM) {
      new IntersectionObserver((e) => {
        clearInterval(timer);
        if (e[0].isIntersecting && !user) timer = setInterval(() => { if (user) { clearInterval(timer); return; } set(cur === Y.length - 1 ? 0 : cur + 1); }, 4200);
      }).observe(document.getElementById("dial"));
    }
  })();

  /* -------------------- 8. COPY + CONTACT FORM -------------------- */
  const toastEl = document.getElementById("copyToast");
  const copyToast = toastEl ? bootstrap.Toast.getOrCreateInstance(toastEl) : null;

  function legacyCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta); return ok;
  }
  $(".btn-copy-inline").on("click", function () {
    const text = String($(this).data("copy"));
    const done = (ok) => { $("#copyToastMsg").text(ok ? `Copied ${text}` : "Copy failed. Please select it manually."); if (copyToast) copyToast.show(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), () => done(legacyCopy(text)));
    else done(legacyCopy(text));
  });

  $("#contactForm").on("submit", function (e) {
    e.preventDefault();
    const name = $.trim($("#senderName").val()), email = $.trim($("#senderEmail").val());
    const subject = $("#senderSubject").val(), message = $.trim($("#senderMessage").val());
    const $fb = $("#formFeedback");
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || !message) {
      $fb.removeClass("d-none success").addClass("error").html('<i class="fa-solid fa-circle-exclamation me-2"></i>Please enter your name, a valid email address and a message.');
      return;
    }
    const href = `mailto:bushrashahid732@gmail.com?subject=${encodeURIComponent(`[Portfolio] ${subject} — ${name}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
    $fb.removeClass("d-none error").addClass("success").html(`<i class="fa-solid fa-circle-check me-2"></i>Thank you, <strong>${$("<div>").text(name).html()}</strong>! Your message is ready. <a href="${href}">Open it in your email app</a> or write to <strong>bushrashahid732@gmail.com</strong>.`);
    this.reset();
  });
});
