/* ==========================================================================
   AKROMO — interactions
   Vanilla JS · no dependencies except the vendored Lenis build
   ========================================================================== */

(function () {
  "use strict";

  var WHATSAPP = "5511999999999";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var clamp = function (v, min, max) { return Math.max(min, Math.min(max, v)); };

  var docEl = document.documentElement;
  var body = document.body;
  var header = $("#siteHeader");
  var preloader = $("#preloader");
  var progressBar = $("#scrollProgress");
  var lenis = null;
  var menuOpen = false;
  var lastFocus = null;
  var lastScrollY = window.scrollY;
  var parallaxItems = [];
  var dustInstances = [];

  /* ------------------------------------------------------------------ */
  /* Lenis                                                              */
  /* ------------------------------------------------------------------ */
  function initLenis() {
    if (!window.Lenis || reduceMotion.matches) return;

    lenis = new window.Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      syncTouch: false
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on("scroll", requestScrollUpdate);
  }

  function scrollToTarget(target, offset) {
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { offset: offset || 0, duration: 1.35 });
    } else {
      var top = target.getBoundingClientRect().top + window.scrollY + (offset || 0);
      window.scrollTo({ top: top, behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Preloader                                                          */
  /* ------------------------------------------------------------------ */
  function runPreloader() {
    if (!preloader) {
      docEl.classList.add("is-loaded");
      return;
    }

    var count = $("#preloaderCount");
    var bar = preloader.querySelector(".preloader__bar span");
    var duration = reduceMotion.matches ? 260 : 1550;
    var start = performance.now();
    var finished = false;

    body.style.overflow = "hidden";
    if (lenis) lenis.stop();

    function finish() {
      if (finished) return;
      finished = true;
      if (count) count.textContent = "100";
      if (bar) bar.style.transform = "scaleX(1)";

      window.setTimeout(function () {
        preloader.classList.add("is-done");
        body.style.overflow = "";
        if (lenis) lenis.start();
        docEl.classList.add("is-loaded");
        window.scrollTo(0, 0);
      }, reduceMotion.matches ? 60 : 220);

      window.setTimeout(function () {
        preloader.style.display = "none";
      }, reduceMotion.matches ? 400 : 1450);
    }

    function tick(now) {
      var p = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (count) count.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (bar) bar.style.transform = "scaleX(" + eased.toFixed(4) + ")";
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        finish();
      }
    }

    requestAnimationFrame(tick);

    /* Safety: never leave the page behind the curtain. */
    window.setTimeout(finish, 6500);
  }

  /* ------------------------------------------------------------------ */
  /* Header, progress, parallax, mobile CTA                             */
  /* ------------------------------------------------------------------ */
  var scrollQueued = false;

  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      updateOnScroll();
    });
  }

  function currentScroll() {
    return lenis ? lenis.scroll : window.scrollY;
  }

  function updateOnScroll() {
    var y = currentScroll();
    var vh = window.innerHeight;

    if (header) {
      if (y > 24) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");

      if (!menuOpen) {
        if (y > lastScrollY + 6 && y > 260) header.classList.add("is-hidden");
        else if (y < lastScrollY - 6 || y <= 260) header.classList.remove("is-hidden");
      }
    }

    if (progressBar) {
      var docHeight = Math.max(body.scrollHeight, docEl.scrollHeight);
      var limit = Math.max(1, docHeight - vh);
      progressBar.style.transform = "scaleX(" + clamp(y / limit, 0, 1).toFixed(4) + ")";
    }

    var cta = $("#mobileCta");
    if (cta) {
      var booking = document.getElementById("agendamento");
      var footer = document.querySelector(".site-footer");
      var bookingRect = booking ? booking.getBoundingClientRect() : null;
      var footerRect = footer ? footer.getBoundingClientRect() : null;
      var bookingVisible = bookingRect && bookingRect.top < vh * 0.8 && bookingRect.bottom > vh * 0.2;
      var footerVisible = footerRect && footerRect.top < vh - 80;
      if (y > vh * 0.9 && y + vh < body.scrollHeight - 120 && !bookingVisible && !footerVisible) {
        cta.classList.add("is-visible");
      } else {
        cta.classList.remove("is-visible");
      }
    }

    updateParallax(y, vh);
    lastScrollY = y;
  }

  function measureParallax() {
    parallaxItems = $$("[data-parallax]").map(function (el) {
      el.style.translate = "none";
      var rect = el.getBoundingClientRect();
      var base = rect.top + window.scrollY;
      var height = rect.height;
      el.style.translate = "";
      return { el: el, base: base, height: height, speed: parseFloat(el.getAttribute("data-speed")) || 0.04 };
    });
  }

  function updateParallax(y, vh) {
    if (reduceMotion.matches) return;
    for (var i = 0; i < parallaxItems.length; i++) {
      var item = parallaxItems[i];
      var viewportY = item.base - y + item.height / 2;
      if (viewportY < -item.height || viewportY > vh + item.height) continue;
      var delta = viewportY - vh / 2;
      var shift = clamp(-delta * item.speed, -90, 90);
      item.el.style.translate = "0 " + shift.toFixed(1) + "px";
    }
  }

  /* ------------------------------------------------------------------ */
  /* Active navigation                                                  */
  /* ------------------------------------------------------------------ */
  function initActiveNav() {
    var links = $$("[data-nav]");
    if (!links.length || !("IntersectionObserver" in window)) return;

    var map = {};
    links.forEach(function (link) {
      var id = link.getAttribute("href");
      if (id && id.charAt(0) === "#") map[id.slice(1)] = link;
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var link = map[entry.target.id];
        if (!link) return;
        links.forEach(function (l) { l.classList.remove("is-active"); });
        link.classList.add("is-active");
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Reveal + counters                                                  */
  /* ------------------------------------------------------------------ */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var duration = reduceMotion.matches ? 0 : 1600;
    var start = performance.now();
    var formatter = new Intl.NumberFormat("pt-BR");

    if (!duration) {
      el.textContent = formatter.format(target);
      return;
    }

    function tick(now) {
      var p = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatter.format(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initReveal() {
    var items = $$("[data-reveal]");

    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      $$("[data-count]").forEach(animateCounter);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add("is-visible");
        $$("[data-count]", el).forEach(animateCounter);
        observer.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Split headings                                                     */
  /* ------------------------------------------------------------------ */
  function splitHeading(el) {
    if (reduceMotion.matches) return;
    if (!el.textContent.trim()) return;

    var original = el.getAttribute("data-split-text") || el.textContent.trim();
    el.setAttribute("data-split-text", original);
    if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", original);

    el.textContent = "";
    var words = original.split(/\s+/);
    var spans = words.map(function (word, index) {
      var span = document.createElement("span");
      span.className = "split__word";
      span.textContent = word;
      el.appendChild(span);
      if (index < words.length - 1) el.appendChild(document.createTextNode(" "));
      return span;
    });

    var lines = [];
    var currentLine = null;
    spans.forEach(function (span) {
      var top = span.offsetTop;
      if (!currentLine || Math.abs(top - currentLine.top) > 2) {
        currentLine = { top: top, words: [] };
        lines.push(currentLine);
      }
      currentLine.words.push(span.textContent);
    });

    var fragment = document.createDocumentFragment();
    lines.forEach(function (line, index) {
      var outer = document.createElement("span");
      outer.className = "split__line";
      var inner = document.createElement("span");
      inner.className = "split__inner";
      inner.style.setProperty("--i", String(index));
      inner.textContent = line.words.join(" ");
      outer.appendChild(inner);
      fragment.appendChild(outer);
    });

    el.textContent = "";
    el.appendChild(fragment);
    el.classList.add("is-split");
  }

  function initSplit() {
    var headings = $$("[data-split]");
    if (!headings.length) return;

    if (reduceMotion.matches) return;

    var run = function () {
      headings.forEach(function (el) {
        var text = el.getAttribute("data-split-text") || el.textContent.trim();
        el.textContent = text;
        splitHeading(el);
      });

      if (!("IntersectionObserver" in window)) {
        headings.forEach(function (el) { el.classList.add("is-visible"); });
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });

      headings.forEach(function (el) { observer.observe(el); });
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(run).catch(run);
    } else {
      run();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Petals                                                             */
  /* ------------------------------------------------------------------ */
  function initPetals() {
    if (reduceMotion.matches) return;

    var containers = $$(".petals");
    var images = ["assets/petal-1.webp", "assets/petal-2.webp", "assets/petal-3.webp"];

    containers.forEach(function (container, containerIndex) {
      var amount = containerIndex === 0 ? 10 : 7;
      for (var i = 0; i < amount; i++) {
        var petal = document.createElement("div");
        petal.className = "petal";

        var width = 12 + Math.random() * 26;
        var duration = 15 + Math.random() * 15;
        var delay = -Math.random() * duration;
        var drift = -8 + Math.random() * 22;

        petal.style.setProperty("--petal-w", width.toFixed(1) + "px");
        petal.style.setProperty("--petal-x", (2 + Math.random() * 96).toFixed(2) + "%");
        petal.style.setProperty("--petal-dur", duration.toFixed(1) + "s");
        petal.style.setProperty("--petal-delay", delay.toFixed(1) + "s");
        petal.style.setProperty("--petal-drift", drift.toFixed(1) + "vw");
        petal.style.setProperty("--petal-rot", String(Math.round(140 + Math.random() * 340)) + "deg");

        var img = document.createElement("img");
        img.src = images[i % images.length];
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.decoding = "async";
        img.width = 300;
        img.height = 310;

        petal.appendChild(img);
        container.appendChild(petal);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Dust canvas                                                        */
  /* ------------------------------------------------------------------ */
  function initDust() {
    if (reduceMotion.matches) return;

    $$(".dust").forEach(function (canvas) {
      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var instance = { canvas: canvas, ctx: ctx, particles: [], width: 0, height: 0, visible: true, dpr: 1 };
      dustInstances.push(instance);

      function resize() {
        var rect = canvas.getBoundingClientRect();
        instance.dpr = Math.min(window.devicePixelRatio || 1, 2);
        instance.width = Math.max(1, rect.width);
        instance.height = Math.max(1, rect.height);
        canvas.width = Math.round(instance.width * instance.dpr);
        canvas.height = Math.round(instance.height * instance.dpr);
        ctx.setTransform(instance.dpr, 0, 0, instance.dpr, 0, 0);

        var count = Math.round(clamp(instance.width * instance.height / 26000, 18, 55));
        instance.particles = [];
        for (var i = 0; i < count; i++) {
          instance.particles.push({
            x: Math.random() * instance.width,
            y: Math.random() * instance.height,
            r: 0.4 + Math.random() * 1.5,
            vx: (Math.random() - 0.5) * 0.08,
            vy: -0.06 - Math.random() * 0.16,
            alpha: 0.08 + Math.random() * 0.32,
            purple: Math.random() > 0.55
          });
        }
      }

      resize();
      instance.resize = resize;

      if ("ResizeObserver" in window) {
        var ro = new ResizeObserver(function () { resize(); });
        ro.observe(canvas);
      }

      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          instance.visible = entries[0].isIntersecting;
        }, { rootMargin: "100px" });
        io.observe(canvas);
      }
    });

    if (!dustInstances.length) return;

    function frame() {
      dustInstances.forEach(function (instance) {
        var ctx = instance.ctx;
        var w = instance.width;
        var h = instance.height;

        ctx.clearRect(0, 0, w, h);
        if (!instance.visible) return;

        for (var i = 0; i < instance.particles.length; i++) {
          var p = instance.particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
          if (p.x < -8) p.x = w + 8;
          if (p.x > w + 8) p.x = -8;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.purple
            ? "rgba(112, 37, 168, " + p.alpha + ")"
            : "rgba(200, 201, 208, " + (p.alpha * 0.8) + ")";
          ctx.fill();
        }
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ */
  /* Custom cursor                                                      */
  /* ------------------------------------------------------------------ */
  function initCursor() {
    var cursor = $("#cursor");
    if (!cursor || !finePointer.matches || reduceMotion.matches) return;

    var label = $(".cursor__label", cursor);
    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    var visible = false;

    function render() {
      cursor.style.setProperty("--cx", x.toFixed(1) + "px");
      cursor.style.setProperty("--cy", y.toFixed(1) + "px");
    }
    render();

    document.addEventListener("mousemove", function (event) {
      x = event.clientX;
      y = event.clientY;
      if (!visible) {
        visible = true;
        cursor.classList.remove("is-hidden");
      }
      render();
    }, { passive: true });

    document.addEventListener("mouseleave", function () {
      cursor.classList.add("is-hidden");
      visible = false;
    });

    function activate(target) {
      var labelled = target.closest("[data-cursor-label]");
      var interactive = target.closest("a, button, [role='button'], [data-cursor-label]");
      if (!interactive) return;
      cursor.classList.add("is-active");
      if (label) {
        label.textContent = labelled ? labelled.getAttribute("data-cursor-label") : "";
      }
    }

    function deactivate() {
      cursor.classList.remove("is-active");
      if (label) label.textContent = "";
    }

    document.addEventListener("mouseover", function (event) {
      activate(event.target);
    }, { passive: true });

    document.addEventListener("mouseout", function (event) {
      var next = event.relatedTarget;
      var stillInteractive = next && next.closest &&
        next.closest("a, button, [role='button'], [data-cursor-label]");
      if (!stillInteractive) deactivate();
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Magnetic buttons                                                   */
  /* ------------------------------------------------------------------ */
  function initMagnetic() {
    if (reduceMotion.matches || !finePointer.matches) return;

    $$("[data-magnetic]").forEach(function (el) {
      el.addEventListener("mousemove", function (event) {
        var rect = el.getBoundingClientRect();
        var relX = event.clientX - rect.left - rect.width / 2;
        var relY = event.clientY - rect.top - rect.height / 2;
        var tx = clamp(relX * 0.22, -9, 9);
        var ty = clamp(relY * 0.3, -7, 7);
        el.style.transform = "translate(" + tx.toFixed(1) + "px, " + ty.toFixed(1) + "px)";
      });

      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Mobile menu                                                        */
  /* ------------------------------------------------------------------ */
  function initMenu() {
    var menu = $("#mobileMenu");
    var toggle = $("#menuToggle");
    var close = $("#menuClose");
    if (!menu || !toggle) return;

    function focusable() {
      return $$("a[href], button:not([disabled])", menu).filter(function (el) {
        return el.offsetParent !== null;
      });
    }

    function openMenu() {
      if (menuOpen) return;
      menuOpen = true;
      lastFocus = document.activeElement;
      menu.inert = false;
      menu.setAttribute("aria-hidden", "false");
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      body.classList.add("menu-open");
      if (lenis) lenis.stop();

      window.setTimeout(function () {
        var first = focusable()[0];
        if (first) first.focus();
      }, 120);
    }

    function closeMenu(returnFocus) {
      if (!menuOpen) return;
      menuOpen = false;
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      menu.inert = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      body.classList.remove("menu-open");
      if (lenis) lenis.start();

      if (returnFocus !== false && lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    }

    toggle.addEventListener("click", function () {
      if (menuOpen) closeMenu(); else openMenu();
    });

    if (close) close.addEventListener("click", function () { closeMenu(); });

    $$("a[href^='#']", menu).forEach(function (link) {
      link.addEventListener("click", function () { closeMenu(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (!menuOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key === "Tab") {
        var items = focusable();
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080 && menuOpen) closeMenu(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Smooth anchors                                                     */
  /* ------------------------------------------------------------------ */
  function initAnchors() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[href^='#']");
      if (!link) return;
      var hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (menuOpen) closeMenu(false);

      var offset = target.id === "inicio" ? 0 : -(header ? header.offsetHeight : 80) + 1;
      scrollToTarget(target, offset);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Testimonials                                                       */
  /* ------------------------------------------------------------------ */
  function initTestimonials() {
    var track = $("#testimonialTrack");
    var prev = $("#testimonialPrev");
    var next = $("#testimonialNext");
    if (!track) return;

    var cards = $$(".testimonial", track);
    var index = 0;

    function isOverflowing() {
      return track.scrollWidth > track.clientWidth + 8;
    }

    function setActive(i) {
      index = clamp(i, 0, cards.length - 1);
      cards.forEach(function (card, cardIndex) {
        card.classList.toggle("is-active", cardIndex === index);
      });
    }

    function go(direction) {
      var nextIndex = index + direction;
      if (nextIndex < 0) nextIndex = cards.length - 1;
      if (nextIndex > cards.length - 1) nextIndex = 0;
      setActive(nextIndex);

      if (isOverflowing()) {
        track.scrollTo({ left: cards[nextIndex].offsetLeft - track.offsetLeft, behavior: reduceMotion.matches ? "auto" : "smooth" });
      }
    }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });

    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
    });

    var scrollTimer;
    track.addEventListener("scroll", function () {
      if (!isOverflowing()) return;
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        var closest = 0;
        var min = Infinity;
        cards.forEach(function (card, cardIndex) {
          var delta = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft);
          if (delta < min) { min = delta; closest = cardIndex; }
        });
        setActive(closest);
      }, 120);
    }, { passive: true });

    setActive(0);
  }

  /* ------------------------------------------------------------------ */
  /* WhatsApp helpers                                                   */
  /* ------------------------------------------------------------------ */
  function waUrl(message) {
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(message);
  }

  function initWhatsAppLinks() {
    $$("[data-wa]").forEach(function (link) {
      var href = link.getAttribute("href") || "";
      if (href.indexOf("wa.me") === -1) return;
      try {
        var url = new URL(href, window.location.href);
        if (!url.searchParams.has("text")) {
          url.searchParams.set("text", "Olá, AKROMO! Vim pelo site e gostaria de agendar uma experiência.");
        }
        link.setAttribute("href", url.toString());
      } catch (err) { /* keep original href */ }
    });
  }

  function setCourse(course) {
    var select = $("#servico");
    if (!select) return;
    var options = $$("option", select);
    var match = options.filter(function (option) {
      return option.value === course || option.textContent.trim() === course;
    })[0];
    if (match) select.value = match.value;
  }

  function initCourses() {
    $$("[data-course]").forEach(function (button) {
      button.addEventListener("click", function () {
        var course = button.getAttribute("data-course") || "";
        setCourse(course);
        var message = "Olá, AKROMO! Tenho interesse no curso \"" + course + "\" do Instituto AKROMO. Gostaria de receber mais informações sobre turmas, valores e inscrição.";
        window.open(waUrl(message), "_blank", "noopener");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Booking form                                                       */
  /* ------------------------------------------------------------------ */
  function maskPhone(value) {
    var digits = value.replace(/\D/g, "").slice(0, 11);
    if (!digits) return "";
    if (digits.length <= 2) return "(" + digits;
    if (digits.length <= 6) return "(" + digits.slice(0, 2) + ") " + digits.slice(2);
    if (digits.length <= 10) return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 6) + "-" + digits.slice(6);
    return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
  }

  function initForm() {
    var form = $("#bookingForm");
    if (!form) return;

    var nameInput = $("#nome");
    var phoneInput = $("#whatsapp");
    var serviceInput = $("#servico");
    var dateInput = $("#data");
    var messageInput = $("#mensagem");
    var status = $("#formStatus");

    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        phoneInput.value = maskPhone(phoneInput.value);
      });
    }

    function fieldOf(input) {
      return input ? input.closest(".field") : null;
    }

    function setInvalid(input, invalid) {
      if (!input) return;
      var field = fieldOf(input);
      if (field) field.classList.toggle("is-invalid", invalid);
      input.setAttribute("aria-invalid", invalid ? "true" : "false");
    }

    function validate() {
      var ok = true;
      var firstInvalid = null;

      var nameValue = nameInput ? nameInput.value.trim() : "";
      var phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, "") : "";
      var serviceValue = serviceInput ? serviceInput.value : "";

      var nameBad = nameValue.length < 2;
      var phoneBad = phoneDigits.length < 10 || phoneDigits.length > 11;
      var serviceBad = !serviceValue;

      setInvalid(nameInput, nameBad);
      setInvalid(phoneInput, phoneBad);
      setInvalid(serviceInput, serviceBad);

      if (nameBad) { ok = false; firstInvalid = firstInvalid || nameInput; }
      if (phoneBad) { ok = false; firstInvalid = firstInvalid || phoneInput; }
      if (serviceBad) { ok = false; firstInvalid = firstInvalid || serviceInput; }

      if (!ok && firstInvalid) firstInvalid.focus();
      return ok;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validate()) {
        if (status) {
          status.textContent = "Revise os campos destacados para continuar.";
          status.classList.add("is-error");
        }
        return;
      }

      var nameValue = nameInput.value.trim();
      var phoneValue = phoneInput.value.trim();
      var serviceValue = serviceInput.value;
      var dateValue = dateInput ? dateInput.value : "";
      var messageValue = messageInput ? messageInput.value.trim() : "";

      var lines = [
        "Olá, AKROMO! Gostaria de agendar uma experiência.",
        "",
        "Nome: " + nameValue,
        "WhatsApp: " + phoneValue,
        "Interesse: " + serviceValue
      ];

      if (dateValue) {
        var parts = dateValue.split("-");
        lines.push("Data desejada: " + parts[2] + "/" + parts[1] + "/" + parts[0]);
      }

      if (messageValue) lines.push("Mensagem: " + messageValue);

      if (status) {
        status.textContent = "Abrindo o WhatsApp…";
        status.classList.remove("is-error");
      }

      window.open(waUrl(lines.join("\n")), "_blank", "noopener");
    });

    $$("input, select, textarea", form).forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") setInvalid(input, false);
        if (status) status.textContent = "";
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Back to top                                                        */
  /* ------------------------------------------------------------------ */
  function initBackToTop() {
    var button = $("#backToTop");
    if (!button) return;
    button.addEventListener("click", function () {
      var hero = document.getElementById("inicio");
      scrollToTarget(hero, 0);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Gallery — pixel swap on click                                      */
  /* ------------------------------------------------------------------ */
  function initGalleryMosaic() {
    var tiles = $$("[data-mosaic]");
    if (!tiles.length) return;

    var CELL = 30;
    var PRIMARY_FILTER = "grayscale(0.35) brightness(0.8) contrast(1.05)";
    var ALT_FILTER = "grayscale(0.05) brightness(0.88) saturate(1.2)";

    function cover(source, width, height, filter) {
      var buffer = document.createElement("canvas");
      buffer.width = width;
      buffer.height = height;
      var c = buffer.getContext("2d");
      if (!c) return buffer;
      if ("filter" in c) c.filter = filter;
      var scale = Math.max(width / source.naturalWidth, height / source.naturalHeight);
      var drawWidth = source.naturalWidth * scale;
      var drawHeight = source.naturalHeight * scale;
      c.drawImage(source, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
      return buffer;
    }

    function buildCells(width, height, size) {
      var cells = [];
      var cols = Math.ceil(width / size);
      var rows = Math.ceil(height / size);
      for (var row = 0; row < rows; row += 1) {
        for (var col = 0; col < cols; col += 1) {
          var jitter = Math.sin(col * 12.9898 + row * 78.233) * 0.5 + 0.5;
          cells.push({ x: col * size, y: row * size, delay: 0.35 * jitter });
        }
      }
      return cells;
    }

    tiles.forEach(function (tile) {
      var button = $(".art-tile__swap", tile);
      var primary = $(".art-tile__img", tile);
      var secondary = $(".art-tile__alt", tile);
      var canvas = $(".art-tile__canvas", tile);
      if (!button || !primary || !secondary || !canvas) return;

      var pressed = false;

      function setPressed(value) {
        pressed = value;
        button.setAttribute("aria-pressed", value ? "true" : "false");
      }

      if (reduceMotion.matches) {
        button.addEventListener("click", function () {
          setPressed(!pressed);
          tile.classList.toggle("is-swapped", pressed);
        });
        return;
      }

      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var frame = canvas.parentNode;
      var cells = [];
      var buffers = null;
      var progress = 0;
      var target = 0;
      var raf = null;
      var point = { x: 0.5, y: 0.5 };
      var width = 0;
      var height = 0;
      var ready = false;
      var built = false;
      var resizeTimer;

      function draw() {
        if (!buffers) return;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(buffers.a, 0, 0);

        if (progress <= 0.001) return;

        var maxDistance = Math.hypot(width, height) || 1;
        var px = point.x * width;
        var py = point.y * height;
        var cellSize = buffers.cell;

        for (var i = 0; i < cells.length; i += 1) {
          var cell = cells[i];
          var centreX = cell.x + cellSize / 2;
          var centreY = cell.y + cellSize / 2;
          var distance = Math.hypot(centreX - px, centreY - py) / maxDistance;
          var delay = Math.min(0.62, distance * 0.55 + cell.delay * 0.45);
          var local = clamp((progress - delay) / (1 - delay), 0, 1);
          if (local <= 0) continue;

          var gap = (1 - local) * cellSize * 0.22;
          ctx.save();
          ctx.beginPath();
          ctx.rect(cell.x + gap / 2, cell.y + gap / 2, cellSize - gap, cellSize - gap);
          ctx.clip();
          var zoom = 1 + (1 - local) * 0.05;
          ctx.translate(centreX, centreY);
          ctx.scale(zoom, zoom);
          ctx.translate(-centreX, -centreY);
          ctx.drawImage(buffers.b, cell.x, cell.y, cellSize, cellSize, cell.x, cell.y, cellSize, cellSize);
          ctx.restore();
        }
      }

      function tick() {
        var delta = target - progress;
        if (Math.abs(delta) < 0.002) {
          progress = target;
          draw();
          raf = null;
          return;
        }
        progress += delta * 0.12;
        draw();
        raf = requestAnimationFrame(tick);
      }

      function animateTo(value) {
        target = value;
        if (raf === null) raf = requestAnimationFrame(tick);
      }

      function build() {
        if (!ready) return;
        var rect = frame.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, Math.round(rect.width * dpr));
        height = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        var cell = Math.max(14, Math.round(CELL * dpr));
        buffers = {
          a: cover(primary, width, height, PRIMARY_FILTER),
          b: cover(secondary, width, height, ALT_FILTER),
          cell: cell
        };
        cells = buildCells(width, height, cell);
        built = true;
        progress = pressed ? 1 : 0;
        target = progress;
        tile.classList.remove("is-swapped");
        tile.classList.add("is-canvas");
        draw();
      }

      var loaded = 0;
      function markLoaded() {
        loaded += 1;
        if (loaded >= 2 && primary.naturalWidth && secondary.naturalWidth) {
          ready = true;
          build();
        }
      }

      function whenLoaded(img, done) {
        if (img.complete && img.naturalWidth > 0) {
          done();
          return;
        }
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      }

      whenLoaded(primary, markLoaded);
      whenLoaded(secondary, markLoaded);

      if (window.ResizeObserver) {
        var observer = new ResizeObserver(function () {
          if (!ready) return;
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(build, 140);
        });
        observer.observe(frame);
      }

      button.addEventListener("click", function (event) {
        setPressed(!pressed);

        if (!built) {
          tile.classList.toggle("is-swapped", pressed);
          return;
        }

        if (event.detail > 0) {
          var rect = tile.getBoundingClientRect();
          point.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
          point.y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
        } else {
          point.x = 0.5;
          point.y = 0.5;
        }

        animateTo(pressed ? 1 : 0);
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Resize                                                             */
  /* ------------------------------------------------------------------ */
  function rebuildSplits() {
    if (reduceMotion.matches) return;
    $$("[data-split]").forEach(function (el) {
      var text = el.getAttribute("data-split-text");
      if (!text) return;
      el.classList.remove("is-split");
      splitHeading(el);
      el.classList.add("is-visible");
    });
  }

  function initResize() {
    var timer;
    window.addEventListener("resize", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        measureParallax();
        rebuildSplits();
        updateOnScroll();
        dustInstances.forEach(function (instance) { if (instance.resize) instance.resize(); });
      }, 220);
    });

    window.addEventListener("load", function () {
      measureParallax();
      updateOnScroll();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                               */
  /* ------------------------------------------------------------------ */
  function init() {
    docEl.classList.add("js");

    try {
      initLenis();
      initWhatsAppLinks();
      initMenu();
      initAnchors();
      initActiveNav();
      initReveal();
      initSplit();
      initPetals();
      initDust();
      initCursor();
      initMagnetic();
      initTestimonials();
      initCourses();
      initGalleryMosaic();
      initForm();
      initBackToTop();
      initResize();

      measureParallax();
      updateOnScroll();

      window.addEventListener("scroll", requestScrollUpdate, { passive: true });
      runPreloader();
    } catch (err) {
      /* Fail open: content must never stay invisible. */
      if (window.console && console.error) console.error("AKROMO init failed:", err);
      docEl.classList.add("is-loaded");
      if (preloader) {
        preloader.classList.add("is-done");
        preloader.style.display = "none";
      }
      body.style.overflow = "";
      $$("[data-reveal]").forEach(function (el) { el.classList.add("is-visible"); });
      $$("[data-split]").forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
