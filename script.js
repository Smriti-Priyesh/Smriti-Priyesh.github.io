/* =========================================================
   CONFIGURATION
   Paste your Google Apps Script Web App URL below when ready
   to connect the RSVP form to Google Sheets.
   Leave empty ("") for local preview mode.
   ========================================================= */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx3i1ij1Tk4lyhecszltl36vpGXwK4iJER2EHARNro4ZrhFCz5OOuyFqsIYJZqdXD2UDw/exec";

document.addEventListener("DOMContentLoaded", () => {
  initPhotoVisibility();
  initMobileNav();
  initHeroEntrance();
  initScrollAnimations();
  initScrollProgress();
  initClickRipples();
  initSparkleTrail();
  initCardTilt();
  initBlessingCounter();
  initAmbientParticles();
  initCountdown();
  initDayFilter();
  initCalendarButtons();
  initLightbox();
  initFAQ();
  initRSVPForm();
});

/* ---------------------------------------------------------
   0. Photo Version Toggle (Photos shown only on /0417/)
   --------------------------------------------------------- */
function initPhotoVisibility() {
  const params = new URLSearchParams(window.location.search);
  const showPhotos =
    Boolean(window.SHOW_PHOTOS) ||
    params.has("0417") ||
    window.location.pathname.includes("/0417");

  if (showPhotos) {
    document.querySelectorAll(".is-photos-hidden").forEach((el) => {
      el.classList.remove("is-photos-hidden");
    });
  }
}

/* ---------------------------------------------------------
   1. Mobile Navigation Toggle
   --------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------------------------------------------------------
   2. Cartoon Flight Map Intro -> Water-Ripple Reveal -> Hero
   --------------------------------------------------------- */
function initHeroEntrance() {
  const flightOverlay = document.getElementById("flight-intro");
  const rippleOverlay = document.getElementById("ripple-intro");
  const skipBtn = document.getElementById("skip-flight-btn");
  const statusEl = document.getElementById("flight-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof gsap === "undefined" || reducedMotion) {
    if (flightOverlay) flightOverlay.style.display = "none";
    if (rippleOverlay) rippleOverlay.style.display = "none";
    return;
  }

  const startRippleAndHero = () => {
    const rtl = gsap.timeline({
      onComplete: () => {
        if (rippleOverlay) rippleOverlay.style.display = "none";
      }
    });

    if (rippleOverlay) {
      rtl.fromTo(
        ".ripple-ring",
        { scale: 0.4, opacity: 0.75 },
        {
          scale: 14,
          opacity: 0,
          duration: 1.15,
          stagger: 0.14,
          ease: "power2.out"
        }
      ).to(
        rippleOverlay,
        { opacity: 0, duration: 0.55, ease: "power2.out" },
        "-=0.75"
      );
    }

    rtl.from(
      ".hero-anim",
      {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: "power2.out"
      },
      "-=0.45"
    );
  };

  if (!flightOverlay) {
    startRippleAndHero();
    return;
  }

  let finished = false;
  const finishFlight = () => {
    if (finished) return;
    finished = true;
    gsap.to(flightOverlay, {
      opacity: 0,
      duration: 0.55,
      ease: "power2.out",
      onComplete: () => {
        flightOverlay.style.display = "none";
        startRippleAndHero();
      }
    });
  };

  skipBtn?.addEventListener("click", finishFlight);

  // Real 3D Orthographic Globe (India & USA only) with true great-circle flight paths
  if (typeof d3 === "undefined" || typeof topojson === "undefined") {
    finishFlight();
    return;
  }

  const size = 420;
  const svg = d3.select("#flight-map");
  svg.selectAll("*").remove();

  const defs = svg.append("defs");
  const grad = defs
    .append("radialGradient")
    .attr("id", "globe-ocean")
    .attr("cx", "36%")
    .attr("cy", "30%")
    .attr("r", "72%");
  grad.append("stop").attr("offset", "0%").attr("stop-color", "#f7fcfa");
  grad.append("stop").attr("offset", "60%").attr("stop-color", "#dceee9");
  grad.append("stop").attr("offset", "100%").attr("stop-color", "#bed9d2");

  const projection = d3
    .geoOrthographic()
    .scale(190)
    .translate([size / 2, size / 2])
    .rotate([-78, -22])
    .clipAngle(90);

  const geoPath = d3.geoPath(projection);
  const g = svg.append("g");

  const spherePath = g.append("path").datum({ type: "Sphere" }).attr("class", "globe-sphere");
  const graticulePath = g.append("path").datum(d3.geoGraticule10()).attr("class", "globe-graticule");
  const countriesGroup = g.append("g");
  const routesGroup = g.append("g");
  const pinsGroup = g.append("g");
  const planesGroup = g.append("g");

  // Exact real-world [longitude, latitude] coordinates
  const mumbai = [72.8777, 19.076];
  const bihar = [85.1376, 25.5941];
  const dallas = [-96.797, 32.7767];

  const interpPriyesh = d3.geoInterpolate(mumbai, dallas);
  const interpSmriti = d3.geoInterpolate(bihar, dallas);

  const trailP = routesGroup.append("path").attr("class", "globe-trail").attr("stroke", "#2c4433");
  const trailS = routesGroup.append("path").attr("class", "globe-trail").attr("stroke", "#5a7d63");

  const cities = [
    { name: "Mumbai (Priyesh)", coords: mumbai, dx: -10, dy: 16, anchor: "end" },
    { name: "Bihar (Smriti)", coords: bihar, dx: 10, dy: -8, anchor: "start" },
    { name: "Dallas, USA ♥", coords: dallas, dx: 0, dy: 20, anchor: "middle" }
  ];

  const pinNodes = pinsGroup
    .selectAll("g")
    .data(cities)
    .enter()
    .append("g");
  pinNodes.append("circle").attr("r", 4.5).attr("fill", "#2c4433").attr("stroke", "#ffffff").attr("stroke-width", 1.2);
  pinNodes
    .append("text")
    .attr("class", "globe-label")
    .attr("x", (d) => d.dx)
    .attr("y", (d) => d.dy)
    .attr("text-anchor", (d) => d.anchor)
    .text((d) => d.name);

  const planePathD =
    "M13 0 L3.5 -2.4 L-4.5 -12 L-7.5 -12 L-3.2 -2.2 L-10.5 -1.6 L-13.5 -5.5 L-15.5 -5.5 L-13.5 0 L-15.5 5.5 L-13.5 5.5 L-10.5 1.6 L-3.2 2.2 L-7.5 12 L-4.5 12 L3.5 2.4 Z";

  const makePlane = (label, color) => {
    const grp = planesGroup.append("g");
    const icon = grp.append("path").attr("d", planePathD).attr("fill", color).attr("stroke", "#ffffff").attr("stroke-width", 0.8);
    grp
      .append("text")
      .attr("class", "globe-label")
      .attr("y", -16)
      .attr("text-anchor", "middle")
      .text(label);
    return { grp, icon };
  };

  const planeP = makePlane("Priyesh", "#2c4433");
  const planeS = makePlane("Smriti", "#4f7559");

  const sampleTrail = (interp, t) => {
    const steps = Math.max(2, Math.round(t * 48));
    const coords = [];
    for (let i = 0; i <= steps; i++) {
      coords.push(interp((i / steps) * t));
    }
    return { type: "LineString", coordinates: coords };
  };

  d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json")
    .then((worldData) => {
      if (finished) return;
      const allCountries = topojson.feature(worldData, worldData.objects.countries).features;
      // Show ONLY India (356) and United States (840) on the circular Earth
      const focusCountries = allCountries.filter((f) => String(f.id) === "356" || String(f.id) === "840");

      const countryPaths = countriesGroup
        .selectAll("path")
        .data(focusCountries)
        .enter()
        .append("path")
        .attr("class", "globe-country");

      const renderFrame = (t) => {
        // Rotate globe smoothly from India (-78, -22) across the northern route to Dallas (97, -33)
        const rotLon = d3.interpolateNumber(-78, 97)(t);
        const rotLat = -22 - 28 * Math.sin(Math.PI * t) - 11 * t;
        projection.rotate([rotLon, rotLat]);

        spherePath.attr("d", geoPath);
        graticulePath.attr("d", geoPath);
        countryPaths.attr("d", geoPath);

        trailP.datum(sampleTrail(interpPriyesh, t)).attr("d", geoPath);
        trailS.datum(sampleTrail(interpSmriti, t)).attr("d", geoPath);

        const centerGeo = projection.invert([size / 2, size / 2]);

        pinNodes.each(function (d) {
          const visible = d3.geoDistance(d.coords, centerGeo) <= Math.PI / 2;
          const pt = projection(d.coords);
          d3.select(this)
            .style("display", visible && pt ? "block" : "none")
            .attr("transform", pt ? `translate(${pt[0].toFixed(1)}, ${pt[1].toFixed(1)})` : null);
        });

        const placePlane = (plane, interp) => {
          const cur = interp(t);
          const ahead = interp(Math.min(1, t + 0.015));
          const pt = projection(cur);
          const ptAhead = projection(ahead);
          const visible = d3.geoDistance(cur, centerGeo) <= Math.PI / 2;

          if (visible && pt) {
            plane.grp
              .style("display", "block")
              .attr("transform", `translate(${pt[0].toFixed(1)}, ${pt[1].toFixed(1)})`);
            if (ptAhead) {
              const angle = (Math.atan2(ptAhead[1] - pt[1], ptAhead[0] - pt[0]) * 180) / Math.PI;
              plane.icon.attr("transform", `rotate(${angle.toFixed(1)})`);
            }
          } else {
            plane.grp.style("display", "none");
          }
        };

        placePlane(planeP, interpPriyesh);
        placePlane(planeS, interpSmriti);
      };

      renderFrame(0);

      const state = { t: 0 };
      const tl = gsap.timeline({ onComplete: finishFlight });
      tl.to({}, { duration: 0.55 })
        .to(state, {
          t: 1,
          duration: 6.2,
          ease: "power1.inOut",
          onUpdate: () => renderFrame(state.t)
        })
        .call(() => {
          if (statusEl) statusEl.textContent = "Landed in Dallas! ♥";
          if (typeof confetti === "function") {
            confetti({
              particleCount: 55,
              spread: 65,
              origin: { y: 0.5 },
              colors: ["#3D5A45", "#5A7D63", "#9BB5A2", "#FAF6EE"]
            });
          }
        })
        .to({}, { duration: 1.1 });
    })
    .catch(() => {
      finishFlight();
    });
}

/* ---------------------------------------------------------
   3. GSAP ScrollTrigger Animations
   --------------------------------------------------------- */
function initScrollAnimations() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray(".reveal-up").forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: "top 86%",
        once: true
      },
      y: 28,
      opacity: 0,
      duration: 0.75,
      ease: "power2.out"
    });
  });

  gsap.from(".reveal-card", {
    scrollTrigger: {
      trigger: ".events-grid",
      start: "top 84%",
      once: true
    },
    y: 36,
    rotationX: 8,
    opacity: 0,
    duration: 0.75,
    stagger: 0.14,
    ease: "power3.out"
  });

  gsap.from(".dress-swatches span", {
    scrollTrigger: {
      trigger: ".dress-grid",
      start: "top 85%",
      once: true
    },
    scale: 0,
    duration: 0.55,
    stagger: 0.08,
    ease: "back.out(1.7)"
  });

  gsap.to(".venue-crest", {
    y: -6,
    duration: 2.6,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });

  // Botanical SVG stroke draw-in & scroll parallax
  gsap.from(".botanical-branch .branch-stem", {
    strokeDasharray: 420,
    strokeDashoffset: 420,
    duration: 1.8,
    ease: "power2.out"
  });

  gsap.from(".botanical-branch .leaf", {
    scale: 0,
    opacity: 0,
    transformOrigin: "center",
    duration: 0.8,
    stagger: 0.08,
    delay: 0.5,
    ease: "back.out(1.6)"
  });

  gsap.to(".branch-left", {
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: true
    },
    y: 90,
    x: -20
  });

  gsap.to(".branch-right", {
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: true
    },
    y: -70,
    x: 20
  });

  // 4. Animated Divider & Card Border Draw-In on Scroll
  gsap.utils.toArray(".gold-divider").forEach((div) => {
    gsap.from(div, {
      scrollTrigger: { trigger: div, start: "top 88%", once: true },
      scaleX: 0,
      duration: 0.85,
      ease: "power2.out"
    });
  });

  gsap.utils.toArray(".story-card, .venue-info-card, .venue-visual-card, .rsvp-card").forEach((card) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: "top 86%", once: true },
      boxShadow: "0 0 0 0 rgba(109, 84, 148, 0)",
      scale: 0.97,
      duration: 0.75,
      ease: "power2.out"
    });
  });
}

/* ---------------------------------------------------------
   3b. Interactive Scroll Progress, Click Ripples, 3D Tilt & Cheers
   --------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      bar.style.width = max > 0 ? `${(doc.scrollTop / max) * 100}%` : "0%";
      ticking = false;
    });
  }, { passive: true });
}

function initClickRipples() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("pointerdown", (e) => {
    const ring = document.createElement("span");
    ring.className = "click-ripple";
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    document.body.appendChild(ring);
    ring.addEventListener("animationend", () => ring.remove());
  });
}

function initSparkleTrail() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let lastTime = 0;
  document.addEventListener("mousemove", (e) => {
    const now = performance.now();
    if (now - lastTime < 85) return;
    lastTime = now;

    const dot = document.createElement("span");
    dot.className = "cursor-sparkle";
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
    document.body.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  });
}

function initCardTilt() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const x = px / rect.width - 0.5;
      const y = py / rect.height - 0.5;
      card.style.setProperty("--mouse-x", `${px}px`);
      card.style.setProperty("--mouse-y", `${py}px`);
      card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function initBlessingCounter() {
  const btn = document.getElementById("send-blessing-btn");
  const countEl = document.getElementById("blessing-count");
  if (!btn || !countEl) return;

  let count = Number(localStorage.getItem("wedding-cheers") || 16);
  countEl.textContent = String(count);

  btn.addEventListener("click", (e) => {
    count += 1;
    countEl.textContent = String(count);
    localStorage.setItem("wedding-cheers", String(count));

    if (typeof gsap !== "undefined") {
      gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" });
    }
    if (typeof confetti === "function") {
      const rect = btn.getBoundingClientRect();
      confetti({
        particleCount: 30,
        spread: 55,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight
        },
        colors: ["#3D5A45", "#5A7D63", "#9BB5A2", "#FAF6EE"]
      });
    }
  });
}

/* ---------------------------------------------------------
   4. Ambient Waterfall Streams & Drifting Lavender Petals
   --------------------------------------------------------- */
function initAmbientParticles() {
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const streams = [];
  const petals = [];
  const count = window.innerWidth < 768 ? 22 : 38;
  const petalCount = window.innerWidth < 768 ? 6 : 11;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < count; i++) {
    streams.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: Math.random() * 24 + 12,
      width: Math.random() * 1.2 + 0.6,
      vy: Math.random() * 2.2 + 1.5,
      alpha: Math.random() * 0.18 + 0.08
    });
  }

  for (let i = 0; i < petalCount; i++) {
    petals.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      rx: Math.random() * 4.5 + 3.5,
      ry: Math.random() * 2.5 + 2,
      vy: Math.random() * 0.55 + 0.35,
      vx: Math.random() * 0.4 + 0.15,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      swayOffset: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.32 + 0.2
    });
  }

  let frame = 0;
  const tick = () => {
    frame += 0.02;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.lineCap = "round";
    for (const s of streams) {
      s.y += s.vy;
      if (s.y - s.len > canvas.height) {
        s.y = -s.len;
        s.x = Math.random() * canvas.width;
      }
      ctx.strokeStyle = `rgba(61, 130, 128, ${s.alpha})`;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - s.len);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }

    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(frame + p.swayOffset) * 0.35;
      p.rot += p.vRot;
      if (p.y > canvas.height + 15 || p.x > canvas.width + 15) {
        p.y = -15;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(90, 125, 99, ${p.alpha})`;
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(tick);
  };
  tick();
}

/* ---------------------------------------------------------
   5. Live Countdown to April 16, 2027 11:00 AM CDT (Dallas)
   --------------------------------------------------------- */
function initCountdown() {
  const target = new Date("2027-04-16T11:00:00-05:00").getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");
  if (!daysEl) return;

  const update = () => {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(3, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minsEl.textContent = String(mins).padStart(2, "0");
    secsEl.textContent = String(secs).padStart(2, "0");
  };

  update();
  setInterval(update, 1000);
}

/* ---------------------------------------------------------
   6. Event Day Filter Tabs
   --------------------------------------------------------- */
function initDayFilter() {
  const tabs = document.querySelectorAll(".day-tab");
  const cards = document.querySelectorAll(".event-card");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      const selectedDay = tab.dataset.day;
      cards.forEach((card) => {
        const show = selectedDay === "all" || card.dataset.day === selectedDay;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
}

/* ---------------------------------------------------------
   7. Post-RSVP Add All Events to Calendar (iPhone, Outlook, Google)
   --------------------------------------------------------- */
const WEDDING_EVENTS = [
  {
    label: "Yellow Splash (Apr 16)",
    title: "Smriti & Priyesh - The Yellow Splash",
    start: "20270416T110000",
    end: "20270416T140000",
    desc: "The Yellow Splash for Smriti & Priyesh at The Westin Dallas Stonebriar."
  },
  {
    label: "Dance, Dine & Dazzle (Apr 16)",
    title: "Smriti & Priyesh - Dance, Dine & Dazzle",
    start: "20270416T170000",
    end: "20270416T223000",
    desc: "Dance, Dine & Dazzle for Smriti & Priyesh at The Westin Dallas Stonebriar."
  },
  {
    label: "The Sacred Seven (Apr 17)",
    title: "Smriti & Priyesh - The Sacred Seven",
    start: "20270417T110000",
    end: "20270417T150000",
    desc: "The Sacred Seven for Smriti & Priyesh at The Westin Dallas Stonebriar."
  },
  {
    label: "Toast & Afterparty (Apr 17)",
    title: "Smriti & Priyesh - Toast & Afterparty",
    start: "20270417T170000",
    end: "20270417T233000",
    desc: "Toast & Afterparty for Smriti & Priyesh at The Westin Dallas Stonebriar."
  }
];

function toUtcCalString(localIso) {
  // Dallas in April is CDT (UTC-5)
  const dt = new Date(`${localIso.slice(0, 4)}-${localIso.slice(4, 6)}-${localIso.slice(6, 8)}T${localIso.slice(9, 11)}:${localIso.slice(11, 13)}:00-05:00`);
  return dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function toIsoWithOffset(localIso) {
  return `${localIso.slice(0, 4)}-${localIso.slice(4, 6)}-${localIso.slice(6, 8)}T${localIso.slice(9, 11)}:${localIso.slice(11, 13)}:00-05:00`;
}

function initCalendarButtons() {
  const modal = document.getElementById("calendar-modal");
  const openBtn = document.getElementById("rsvp-calendar-btn");
  const weekendGoogle = document.getElementById("cal-weekend-google");
  const weekendOutlook = document.getElementById("cal-weekend-outlook");
  const googleLinksWrap = document.getElementById("cal-google-links");
  const closeBtn = document.getElementById("calendar-modal-close");
  if (!modal) return;

  const location = "The Westin Dallas Stonebriar Golf Resort & Spa, 1549 Legacy Dr, Frisco, TX 75034";
  const weekendTitle = "Smriti & Priyesh Wedding Weekend";
  const weekendDetails =
    "April 16: The Yellow Splash (11:00 AM) & Dance, Dine & Dazzle (5:00 PM)\n" +
    "April 17: The Sacred Seven (11:00 AM) & Toast & Afterparty (5:00 PM)";

  if (weekendGoogle) {
    weekendGoogle.href =
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(weekendTitle)}` +
      `&dates=${toUtcCalString("20270416T110000")}/${toUtcCalString("20270417T233000")}` +
      `&details=${encodeURIComponent(weekendDetails)}` +
      `&location=${encodeURIComponent(location)}`;
  }

  if (weekendOutlook) {
    weekendOutlook.href =
      `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent` +
      `&subject=${encodeURIComponent(weekendTitle)}` +
      `&startdt=${encodeURIComponent(toIsoWithOffset("20270416T110000"))}` +
      `&enddt=${encodeURIComponent(toIsoWithOffset("20270417T233000"))}` +
      `&body=${encodeURIComponent(weekendDetails)}` +
      `&location=${encodeURIComponent(location)}`;
  }

  if (googleLinksWrap) {
    googleLinksWrap.innerHTML = "";
    WEDDING_EVENTS.forEach((ev) => {
      const a = document.createElement("a");
      a.className = "btn btn-outline";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = ev.label;
      a.href =
        `https://calendar.google.com/calendar/render?action=TEMPLATE` +
        `&text=${encodeURIComponent(ev.title)}` +
        `&dates=${toUtcCalString(ev.start)}/${toUtcCalString(ev.end)}` +
        `&details=${encodeURIComponent(ev.desc)}` +
        `&location=${encodeURIComponent(location)}`;
      googleLinksWrap.appendChild(a);
    });
  }

  openBtn?.addEventListener("click", () => {
    modal.hidden = false;
  });

  const close = () => {
    modal.hidden = true;
  };
  closeBtn?.addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
}

/* ---------------------------------------------------------
   7b. Photo Lightbox & FAQ Accordion
   --------------------------------------------------------- */
function initLightbox() {
  const lightbox = document.getElementById("photo-lightbox");
  const imgEl = document.getElementById("lightbox-img");
  const caption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  if (!lightbox || !imgEl) return;

  document.querySelectorAll(".photo-card").forEach((card) => {
    card.addEventListener("click", () => {
      imgEl.src = card.dataset.src || "";
      caption.textContent = card.dataset.caption || "";
      lightbox.hidden = false;
    });
  });

  const close = () => {
    lightbox.hidden = true;
    imgEl.src = "";
  };
  closeBtn?.addEventListener("click", close);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
}

function initFAQ() {
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      const answer = btn.nextElementSibling;
      if (answer) answer.hidden = expanded;
    });
  });
}

/* ---------------------------------------------------------
   8. RSVP Form (Local Preview + Google Sheets Ready)
   --------------------------------------------------------- */
function initRSVPForm() {
  const form = document.getElementById("rsvp-form");
  const successBox = document.getElementById("rsvp-success");
  const errorBox = document.getElementById("form-error");
  const attendanceSelect = document.getElementById("attendance");
  const travelDatesRow = document.getElementById("travel-dates-row");
  const eventsGroup = document.getElementById("events-checkbox-group");
  const arrivalInput = document.getElementById("arrival-date");
  const departureInput = document.getElementById("departure-date");
  const submitBtn = document.getElementById("rsvp-submit-btn");
  const resetBtn = document.getElementById("rsvp-reset-btn");
  const messageBox = document.getElementById("message");
  if (!form) return;

  document.querySelectorAll(".comment-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (!messageBox) return;
      const text = chip.dataset.text || "";
      const current = messageBox.value.trim();
      if (!current) {
        messageBox.value = text;
      } else if (!current.includes(text)) {
        messageBox.value = `${current} — ${text}`;
      }
      messageBox.focus();
    });
  });

  attendanceSelect?.addEventListener("change", () => {
    const declined = attendanceSelect.value === "Regretfully Declines";
    travelDatesRow.style.display = declined ? "none" : "grid";
    if (eventsGroup) eventsGroup.style.display = declined ? "none" : "flex";
    arrivalInput.required = !declined;
    departureInput.required = !declined;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const name = document.getElementById("guest-name").value.trim();
    const email = document.getElementById("guest-email").value.trim();
    const attendance = attendanceSelect.value;
    const guestCount = document.getElementById("guest-count").value;
    const arrivalDate = arrivalInput.value;
    const departureDate = departureInput.value;
    const accepted = attendance === "Joyfully Accepts";
    const yellowSplash = accepted && document.getElementById("ev-yellow-splash")?.checked ? "Yes" : "No";
    const danceDineDazzle = accepted && document.getElementById("ev-dance-dine-dazzle")?.checked ? "Yes" : "No";
    const theSacredSeven = accepted && document.getElementById("ev-the-sacred-seven")?.checked ? "Yes" : "No";
    const toastAfterparty = accepted && document.getElementById("ev-toast-afterparty")?.checked ? "Yes" : "No";
    const dietary = document.getElementById("dietary").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !email.includes("@")) {
      errorBox.textContent = "Please enter your full name and a valid email address.";
      errorBox.hidden = false;
      return;
    }

    if (accepted && (!arrivalDate || !departureDate)) {
      errorBox.textContent = "Please select both your arrival day and departure day.";
      errorBox.hidden = false;
      return;
    }

    const payload = {
      name,
      email,
      attendance,
      guestCount: accepted ? guestCount : "0",
      arrivalDate: accepted ? arrivalDate : "",
      departureDate: accepted ? departureDate : "",
      yellowSplash,
      danceDineDazzle,
      theSacredSeven,
      toastAfterparty,
      dietary: dietary || "None",
      message: message || ""
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      if (GOOGLE_SCRIPT_URL) {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
      }

      document.getElementById("confirm-name").textContent = name;
      document.getElementById("confirm-summary").textContent =
        attendance === "Joyfully Accepts"
          ? `We have recorded ${guestCount} guest(s) arriving ${arrivalDate} and departing ${departureDate}. We can't wait to celebrate with you in Dallas!`
          : "We will miss you in Dallas, and thank you for sending your love and wishes!";

      document.getElementById("preview-mode-note").hidden = Boolean(GOOGLE_SCRIPT_URL);
      const rsvpCalBtn = document.getElementById("rsvp-calendar-btn");
      if (rsvpCalBtn) {
        rsvpCalBtn.hidden = attendance !== "Joyfully Accepts";
      }

      const rsvpCard = form.closest(".rsvp-card");
      if (typeof gsap !== "undefined" && rsvpCard) {
        gsap.to(rsvpCard, {
          rotationY: 90,
          duration: 0.28,
          ease: "power2.in",
          onComplete: () => {
            form.hidden = true;
            successBox.hidden = false;
            gsap.fromTo(
              rsvpCard,
              { rotationY: -90 },
              { rotationY: 0, duration: 0.35, ease: "power2.out" }
            );
          }
        });
      } else {
        form.hidden = true;
        successBox.hidden = false;
      }

      if (typeof confetti === "function") {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.65 },
          colors: ["#3D5A45", "#5A7D63", "#9BB5A2", "#FAF6EE"]
        });
      }
    } catch (err) {
      errorBox.textContent = "Something went wrong sending your RSVP. Please try again.";
      errorBox.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send RSVP";
    }
  });

  resetBtn?.addEventListener("click", () => {
    form.reset();
    travelDatesRow.style.display = "grid";
    if (eventsGroup) eventsGroup.style.display = "flex";
    arrivalInput.required = true;
    departureInput.required = true;
    successBox.hidden = true;
    form.hidden = false;
  });
}
