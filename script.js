/* =========================================================
   CONFIGURATION
   Paste your Google Apps Script Web App URL below when ready
   to connect the RSVP form to Google Sheets.
   Leave empty ("") for local preview mode.
   ========================================================= */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3pb-fu_wfIv-1fkgn8XVItVrtDTigJDKzH8XBxK8kshzbMYmd5Dtkb3zZWJZpU4B4GA/exec";

document.addEventListener("DOMContentLoaded", () => {
  initThemeSwitcher();
  initMobileNav();
  initHeroEntrance();
  initScrollAnimations();
  initAmbientParticles();
  initCountdown();
  initDayFilter();
  initCalendarButtons();
  initLightbox();
  initFAQ();
  initRSVPForm();
});

/* ---------------------------------------------------------
   0. Theme Switcher (Ivory & Sage, Spring, Waterfall)
   --------------------------------------------------------- */
function initThemeSwitcher() {
  const dots = document.querySelectorAll(".theme-dot");
  const saved = localStorage.getItem("wedding-theme-v2") || "ivory";
  if (saved !== "ivory") {
    document.documentElement.setAttribute("data-theme", saved);
  }
  dots.forEach((dot) => {
    dot.classList.toggle("active", dot.dataset.theme === saved);
    dot.addEventListener("click", () => {
      const theme = dot.dataset.theme;
      if (theme === "ivory") {
        document.documentElement.removeAttribute("data-theme");
      } else {
        document.documentElement.setAttribute("data-theme", theme);
      }
      localStorage.setItem("wedding-theme-v2", theme);
      dots.forEach((d) => d.classList.toggle("active", d === dot));
    });
  });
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
   2. Water-Ripple Intro Reveal & Smooth Hero Entrance
   --------------------------------------------------------- */
function initHeroEntrance() {
  const rippleOverlay = document.getElementById("ripple-intro");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof gsap === "undefined" || reducedMotion) {
    if (rippleOverlay) rippleOverlay.style.display = "none";
    return;
  }

  const tl = gsap.timeline({
    onComplete: () => {
      if (rippleOverlay) rippleOverlay.style.display = "none";
    }
  });

  if (rippleOverlay) {
    tl.fromTo(
      ".ripple-ring",
      { scale: 0.4, opacity: 0.75 },
      {
        scale: 14,
        opacity: 0,
        duration: 1.25,
        stagger: 0.16,
        ease: "power2.out"
      }
    ).to(
      rippleOverlay,
      {
        opacity: 0,
        duration: 0.65,
        ease: "power2.out"
      },
      "-=0.85"
    );
  }

  tl.from(
    ".hero-anim",
    {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: "power2.out"
    },
    "-=0.55"
  );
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
    y: 24,
    opacity: 0,
    duration: 0.65,
    stagger: 0.12,
    ease: "power2.out"
  });
}

/* ---------------------------------------------------------
   4. Ambient Cascading Waterfall Animation
   --------------------------------------------------------- */
function initAmbientParticles() {
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const streams = [];
  const count = window.innerWidth < 768 ? 36 : 75;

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
      len: Math.random() * 28 + 14,
      width: Math.random() * 1.4 + 0.6,
      vy: Math.random() * 2.4 + 1.6,
      alpha: Math.random() * 0.22 + 0.08
    });
  }

  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of streams) {
      s.y += s.vy;
      if (s.y - s.len > canvas.height) {
        s.y = -s.len;
        s.x = Math.random() * canvas.width;
      }
      const grad = ctx.createLinearGradient(s.x, s.y - s.len, s.x, s.y);
      grad.addColorStop(0, "rgba(61, 130, 128, 0)");
      grad.addColorStop(1, `rgba(61, 130, 128, ${s.alpha})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = s.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - s.len);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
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
   7. Add to Calendar (Google, Apple/iPhone .ics, Outlook)
   --------------------------------------------------------- */
function toUtcIcsString(localIso) {
  // Dallas in April is CDT (UTC-5)
  const dt = new Date(`${localIso.slice(0, 4)}-${localIso.slice(4, 6)}-${localIso.slice(6, 8)}T${localIso.slice(9, 11)}:${localIso.slice(11, 13)}:00-05:00`);
  return dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function toIsoWithOffset(localIso) {
  return `${localIso.slice(0, 4)}-${localIso.slice(4, 6)}-${localIso.slice(6, 8)}T${localIso.slice(9, 11)}:${localIso.slice(11, 13)}:00-05:00`;
}

function initCalendarButtons() {
  const modal = document.getElementById("calendar-modal");
  const titleEl = document.getElementById("calendar-modal-title");
  const googleLink = document.getElementById("cal-google-link");
  const outlookLink = document.getElementById("cal-outlook-link");
  const icsBtn = document.getElementById("cal-ics-btn");
  const closeBtn = document.getElementById("calendar-modal-close");
  if (!modal) return;

  const location = "The Westin Dallas Stonebriar Golf Resort & Spa, 1549 Legacy Dr, Frisco, TX 75034";
  let activeEvent = null;

  document.querySelectorAll(".btn-calendar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { title, start, end, desc } = btn.dataset;
      const startUtc = toUtcIcsString(start);
      const endUtc = toUtcIcsString(end);
      activeEvent = { title, startUtc, endUtc, desc };

      titleEl.textContent = title;
      googleLink.href =
        `https://calendar.google.com/calendar/render?action=TEMPLATE` +
        `&text=${encodeURIComponent(title)}` +
        `&dates=${startUtc}/${endUtc}` +
        `&details=${encodeURIComponent(desc)}` +
        `&location=${encodeURIComponent(location)}`;

      outlookLink.href =
        `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent` +
        `&subject=${encodeURIComponent(title)}` +
        `&startdt=${encodeURIComponent(toIsoWithOffset(start))}` +
        `&enddt=${encodeURIComponent(toIsoWithOffset(end))}` +
        `&body=${encodeURIComponent(desc)}` +
        `&location=${encodeURIComponent(location)}`;

      modal.hidden = false;
    });
  });

  icsBtn?.addEventListener("click", () => {
    if (!activeEvent) return;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Smriti and Priyesh Wedding//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@smritiandpriyesh`,
      `DTSTAMP:${toUtcIcsString("20270416T110000")}`,
      `DTSTART:${activeEvent.startUtc}`,
      `DTEND:${activeEvent.endUtc}`,
      `SUMMARY:${activeEvent.title}`,
      `DESCRIPTION:${activeEvent.desc}`,
      `LOCATION:${location}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeEvent.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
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
  const arrivalInput = document.getElementById("arrival-date");
  const departureInput = document.getElementById("departure-date");
  const submitBtn = document.getElementById("rsvp-submit-btn");
  const resetBtn = document.getElementById("rsvp-reset-btn");
  if (!form) return;

  attendanceSelect?.addEventListener("change", () => {
    const declined = attendanceSelect.value === "Regretfully Declines";
    travelDatesRow.style.display = declined ? "none" : "grid";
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
    const dietary = document.getElementById("dietary").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !email.includes("@")) {
      errorBox.textContent = "Please enter your full name and a valid email address.";
      errorBox.hidden = false;
      return;
    }

    if (attendance === "Joyfully Accepts" && (!arrivalDate || !departureDate)) {
      errorBox.textContent = "Please select both your arrival day and departure day.";
      errorBox.hidden = false;
      return;
    }

    const payload = {
      name,
      email,
      attendance,
      guestCount: attendance === "Regretfully Declines" ? "0" : guestCount,
      arrivalDate: attendance === "Regretfully Declines" ? "" : arrivalDate,
      departureDate: attendance === "Regretfully Declines" ? "" : departureDate,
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
      form.hidden = true;
      successBox.hidden = false;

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
    arrivalInput.required = true;
    departureInput.required = true;
    successBox.hidden = true;
    form.hidden = false;
  });
}
