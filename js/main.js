(function () {
  var config = window.VELOX_CONFIG || {};
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Config wiring (links, email, form endpoint, brand) ---------- */
  document.querySelectorAll("[data-config]").forEach(function (el) {
    var key = el.getAttribute("data-config");
    var value = key.split(".").reduce(function (obj, k) { return obj && obj[k]; }, config);
    if (!value) return;
    if (key === "email") {
      el.textContent = value;
      el.href = "mailto:" + value;
      return;
    }
    if (el.tagName === "A") el.href = value;
    if (el.tagName === "FORM") el.setAttribute("data-endpoint", value);
  });
  if (config.brandName) {
    document.querySelectorAll("[data-brand]").forEach(function (el) { el.textContent = config.brandName; });
  }

  /* ---------- Nav ---------- */
  var nav = document.querySelector(".nav");
  var last = 0;
  function onScrollNav(y) {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > last && y > window.innerHeight * 0.9);
    last = y;
  }

  var toggle = document.querySelector(".nav-toggle");
  var sheet = document.getElementById("nav-sheet");
  function closeSheet() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = toggle.getAttribute("data-closed") || "Menu";
  }
  if (toggle && sheet) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.textContent = open ? (toggle.getAttribute("data-closed") || "Menu") : (toggle.getAttribute("data-open") || "Close");
      sheet.hidden = open;
    });
    sheet.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeSheet); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  }

  var skip = document.querySelector(".skip-link");
  if (skip) skip.addEventListener("click", function () {
    var main = document.getElementById("main");
    if (main) main.focus({ preventScroll: true });
  });

  /* ---------- Links that pre-select the contact topic ---------- */
  var topicSelect = document.querySelector('#contact select[name="topic"]');
  function setTopic(value) {
    if (!topicSelect) return;
    if (Array.prototype.some.call(topicSelect.options, function (o) { return o.value === value; })) topicSelect.value = value;
  }
  document.querySelectorAll("[data-topic]").forEach(function (a) {
    a.addEventListener("click", function () { setTopic(a.getAttribute("data-topic")); });
  });
  var qTopic = new URLSearchParams(window.location.search).get("topic");
  if (qTopic) setTopic(qTopic);

  /* ---------- Manifesto: split into words ---------- */
  var words = [];
  document.querySelectorAll("[data-words]").forEach(function (el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    text.split(/\s+/).forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "w";
      s.setAttribute("aria-hidden", "true");
      s.textContent = w;
      el.appendChild(s);
      el.appendChild(document.createTextNode(" "));
      words.push(s);
    });
  });

  /* ---------- Method: step state ---------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var methodN = document.querySelector("[data-method-n]");
  function setStep(i) {
    steps.forEach(function (s, j) { s.classList.toggle("is-active", j === i); });
    if (methodN && steps[i]) methodN.textContent = steps[i].getAttribute("data-step");
  }

  /* ---------- Motion ---------- */
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var hero = document.querySelector("[data-hero]");

  if (reduce || !gsap || !ST) {
    words.forEach(function (w) { w.classList.add("is-on"); });
    steps.forEach(function (s) { s.classList.add("is-active"); });
    window.addEventListener("scroll", function () { onScrollNav(window.scrollY); }, { passive: true });
  } else {
    gsap.registerPlugin(ST);
    var ease = "expo.out";

    /* Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. */
    var lenis = null;
    if (window.Lenis) {
      lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      lenis.on("scroll", function (e) { ST.update(); onScrollNav(e.scroll); });
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (e) {
          var id = a.getAttribute("href");
          if (id.length < 2) return;
          var target = document.querySelector(id);
          if (!target) return;
          e.preventDefault();
          lenis.scrollTo(target, { offset: id === "#contact" ? -40 : 0 });
        });
      });
    } else {
      window.addEventListener("scroll", function () { onScrollNav(window.scrollY); }, { passive: true });
    }

    /* Hero entrance: words rise out of a mask, then the furniture. */
    var intro = gsap.timeline({ defaults: { ease: ease } });
    intro
      .from(".hero-lamp span", { scaleX: 0, opacity: 0, duration: 1.6, stagger: 0.12 })
      .from(".hero-word--back .reveal-line", { yPercent: 40, opacity: 0, duration: 1.8 }, 0.2)
      .from(".hero-word--front .reveal-line", { yPercent: 40, opacity: 0, duration: 1.8 }, 0.45)
      .from(".nav > *", { y: -16, opacity: 0, duration: 1.2, stagger: 0.06 }, 0.3)
      .from(".hero-plate", { y: 24, opacity: 0, duration: 1.4 }, 0.8)
      .from(".seal-btn", { scale: 0.6, opacity: 0, duration: 1.6 }, 0.9)
      .from(".hero-sub, .hero-scroll", { y: 16, opacity: 0, duration: 1.2, stagger: 0.1 }, 1.1);

    /* Hero scroll: tell the 3D scene, and part the two words. */
    if (hero) {
      ST.create({
        trigger: hero, start: "top top", end: "bottom top", scrub: true,
        onUpdate: function (self) { window.dispatchEvent(new CustomEvent("hero:progress", { detail: self.progress })); }
      });
      gsap.to(".hero-word--back", { xPercent: -18, opacity: 0.25, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });
      gsap.to(".hero-word--front", { xPercent: 14, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });
      gsap.to(".hero-plate, .hero-foot", { y: -60, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "35% top", end: "80% top", scrub: 1 } });
    }

    /* Restrained reveals: opacity plus a short rise, once. */
    gsap.utils.toArray(".section-head:not(.comm-head), .intro > *, .cap, .offer, .contact-intro, .form, .footer-grid").forEach(function (el) {
      gsap.from(el, { y: 22, opacity: 0, duration: 1.4, ease: ease, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
    });
    gsap.from(".footer-giant", { yPercent: 30, opacity: 0, duration: 2, ease: ease, scrollTrigger: { trigger: ".footer", start: "top 90%", once: true } });

    /* Vitruvian figure draws itself. */
    drawOn(".vitruvian rect, .vitruvian circle:not(.v-gold), .vitruvian line", ".intro", "top 75%", "top 25%");

    /* Commissions: pin the section and scrub the track sideways. */
    var commSection = document.querySelector(".commissions");
    var track = document.querySelector(".comm-track");
    if (commSection && track && window.matchMedia("(min-width: 861px)").matches) {
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var slide = gsap.to(track, {
        x: function () { return -distance(); }, ease: "none",
        scrollTrigger: {
          trigger: commSection, start: "top top", end: function () { return "+=" + distance(); },
          pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) { gsap.set(".comm-progress span", { scaleX: self.progress }); }
        }
      });
      gsap.utils.toArray(".comm").forEach(function (panel) {
        var lines = panel.querySelectorAll(".comm-art circle:not(.dot), .comm-art rect, .comm-art line, .comm-art path");
        lines.forEach(prepStroke);
        gsap.to(lines, {
          strokeDashoffset: 0, stagger: 0.05, ease: "power2.out",
          scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left 85%", end: "center 55%", scrub: 1 }
        });
        gsap.from(panel.querySelector(".comm-body"), {
          opacity: 0, x: 40, ease: "expo.out",
          scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left 80%", end: "left 40%", scrub: 1 }
        });
      });
    }

    /* Method: geometry drawn by scroll across the whole section; steps light up. */
    var method = document.querySelector(".method");
    if (method && window.matchMedia("(min-width: 861px)").matches) {
      var geo = gsap.utils.toArray(".method-geo .g");
      geo.forEach(prepStroke);
      var tl = gsap.timeline({ scrollTrigger: { trigger: ".method-steps", start: "top 60%", end: "bottom 80%", scrub: 1 } });
      geo.forEach(function (p, i) { tl.to(p, { strokeDashoffset: 0, ease: "power2.inOut", duration: 1 }, i); });
      tl.to(".method-geo", { rotate: 45, ease: "none", duration: geo.length }, 0);
      steps.forEach(function (s, i) {
        ST.create({ trigger: s, start: "top 55%", end: "bottom 55%", onToggle: function (self) { if (self.isActive) setStep(i); } });
      });
      setStep(0);
    } else {
      steps.forEach(function (s) { s.classList.add("is-active"); });
    }

    /* Manifesto: words light up with scroll position. */
    if (words.length) {
      ST.create({
        trigger: ".manifesto", start: "top 75%", end: "bottom 60%", scrub: true,
        onUpdate: function (self) {
          var n = Math.round(self.progress * words.length);
          words.forEach(function (w, i) { w.classList.toggle("is-on", i < n); });
        }
      });
    }
  }

  function prepStroke(p) {
    var len = p.getTotalLength ? p.getTotalLength() : 1000;
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
  }
  function drawOn(sel, trigger, start, end) {
    var els = gsap.utils.toArray(sel);
    els.forEach(prepStroke);
    gsap.to(els, { strokeDashoffset: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: trigger, start: start, end: end, scrub: 1 } });
  }

  /* ---------- Forms (2xx-only success; see js/form-submit.js) ---------- */
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var err = form.querySelector(".form-error");
    var sendErr = form.querySelector(".form-send-error");
    var ok = form.querySelector(".form-ok");
    var requiredMsg = form.getAttribute("data-msg-required") || "Fill in this field.";
    var emailMsg = form.getAttribute("data-msg-email") || "Enter a valid email.";
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (ok) ok.hidden = true;
      if (sendErr) sendErr.hidden = true;
      var trap = form.querySelector('[name="company_website"]');
      if (trap && trap.value) return;
      var bad = null;
      var fields = {};
      form.querySelectorAll("input, select, textarea").forEach(function (field) {
        if (field.name === "company_website") return;
        field.removeAttribute("aria-invalid");
        var empty = field.required && !String(field.value).trim();
        var badEmail = field.type === "email" && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        if ((empty || badEmail) && !bad) bad = field;
        if (empty || badEmail) field.setAttribute("aria-invalid", "true");
        if (field.name) fields[field.name] = field.value;
      });
      if (bad) {
        if (err) {
          err.hidden = false;
          err.textContent = bad.type === "email" && bad.value ? emailMsg : requiredMsg;
        }
        bad.focus();
        return;
      }
      if (err) err.hidden = true;
      var button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;
      var payload = {
        form: form.getAttribute("data-form"),
        offer: form.getAttribute("data-offer") || form.getAttribute("data-form"),
        language: doc.lang,
        page: window.location.pathname
      };
      Object.keys(fields).forEach(function (k) { payload[k] = fields[k]; });
      var forms = window.VELOX_FORMS;
      forms.postLead(form.getAttribute("data-endpoint") || config.formEndpoint, payload).then(function (result) {
        if (forms.formOutcome(result) === "success") {
          if (ok) ok.hidden = false;
          form.reset();
          return;
        }
        if (button) button.disabled = false;
        if (sendErr) sendErr.hidden = false;
      });
    });
  });
})();
