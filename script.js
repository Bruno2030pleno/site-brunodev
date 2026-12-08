/* BrunoDev — interações e animações */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WA_NUMBER = "5585996366604";
  const fmtBRL = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  /* Toast */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg, isError) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.toggle("is-error", !!isError);
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3800);
  }

  /* Ano */
  const fy = $("#footerYear");
  if (fy) fy.textContent = `© ${new Date().getFullYear()} BrunoDev`;

  /* Header + progresso + voltar ao topo + sticky CTA */
  const header = $("#siteHeader"), progress = $("#scrollProgress"), backTop = $("#backTop"), stickyCta = $("#stickyCta");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    if (backTop) backTop.classList.toggle("is-visible", y > 700);
    if (stickyCta) stickyCta.classList.toggle("is-visible", y > 620 && y < document.documentElement.scrollHeight - innerHeight - 500);
    // steps progress
    const stepsEl = $(".steps-wrap");
    if (stepsEl) {
      const r = stepsEl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
      const bar = $("#stepsProgress"); if (bar) bar.style.width = (p * 100) + "%";
    }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" }));

  /* Menu mobile */
  const navToggle = $("#navToggle"), nav = $("#nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => { nav.classList.remove("is-open"); navToggle.setAttribute("aria-expanded", "false"); }));
    document.addEventListener("click", (e) => { if (nav.classList.contains("is-open") && !nav.contains(e.target) && !navToggle.contains(e.target)) { nav.classList.remove("is-open"); navToggle.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { nav.classList.remove("is-open"); navToggle.setAttribute("aria-expanded", "false"); } });
  }

  /* Reveal on scroll (IntersectionObserver) */
  const revealEls = $$(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const d = en.target.dataset.delay || 0;
          setTimeout(() => en.target.classList.add("is-visible"), Number(d));
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  /* Nav ativa por seção */
  const navLinks = $$(".nav a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* Contadores animados */
  function animateCounter(el) {
    const target = Number(el.dataset.target || 0), suffix = el.dataset.suffix || "";
    if (prefersReduced) { el.textContent = target + suffix; return; }
    const dur = 1400, start = performance.now();
    (function tick(now) {
      const p = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  const counters = $$(".counter");
  if (counters.length) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { animateCounter(e.target); cio.unobserve(e.target); } }), { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* Hero: palavra rotativa (typewriter) */
  const rotator = $("#heroRotator");
  if (rotator && !prefersReduced) {
    const words = ["clientes", "pedidos", "agendamentos", "vendas"];
    let wi = 0;
    setInterval(() => {
      rotator.classList.add("is-changing");
      setTimeout(() => { wi = (wi + 1) % words.length; rotator.textContent = words[wi]; rotator.classList.remove("is-changing"); }, 260);
    }, 2800);
  }

  /* Hero: canvas de partículas leves */
  const canvas = $("#heroCanvas");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let W, H, pts = [], raf;
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      W = canvas.width = r.width; H = canvas.height = r.height;
      const n = Math.min(55, Math.floor(W / 26));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .6 }));
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(23,122,76,.28)"; ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy);
        if (d < 120) { ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.strokeStyle = `rgba(23,122,76,${(1 - d / 120) * .14})`; ctx.stroke(); }
      }
      raf = requestAnimationFrame(draw);
    }
    resize(); draw();
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => document.hidden ? cancelAnimationFrame(raf) : draw());
  }

  /* Hero: tilt 3D sutil */
  const tilt = $("#heroTilt");
  if (tilt && !prefersReduced && matchMedia("(pointer: fine)").matches) {
    const hero = $(".hero");
    hero.addEventListener("mousemove", (e) => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.transform = `perspective(1100px) rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg)`;
    });
    hero.addEventListener("mouseleave", () => { tilt.style.transform = "perspective(1100px)"; tilt.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)"; setTimeout(() => tilt.style.transition = "", 600); });
  }

  /* Botões magnéticos (desktop) */
  if (!prefersReduced && matchMedia("(pointer: fine)").matches) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => { const r = btn.getBoundingClientRect(); btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .08}px, ${(e.clientY - r.top - r.height / 2) * .18 - 2}px)`; });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }

  /* Marquee: duplicar trilha para loop infinito */
  const track = $("#marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* Fluxo animado (Na prática) */
  const flowSteps = $$(".flow-step"), flowBar = $("#flowProgress");
  if (flowSteps.length && !prefersReduced) {
    let idx = 0;
    setInterval(() => {
      flowSteps.forEach((s, i) => s.classList.toggle("is-current", i === idx));
      if (flowBar) flowBar.style.width = ((idx + 1) / flowSteps.length) * 100 + "%";
      idx = (idx + 1) % flowSteps.length;
    }, 1600);
  } else if (flowBar) flowBar.style.width = "100%";

  /* Filtro de exemplos com animação + contagem */
  const filterBtns = $$(".filter[data-filter]"), cards = $$(".biz-card[data-category]"), emptyMsg = $("#examplesEmpty"), resultLabel = $("#filtersResult");
  // contadores nos filtros
  $$(".filter-count").forEach((badge) => {
    const key = badge.dataset.countFor;
    badge.textContent = key === "all" ? cards.length : cards.filter((c) => c.dataset.category === key).length;
  });
  function updateResultLabel(n) { if (resultLabel) resultLabel.textContent = n === cards.length ? `${n} exemplos` : `${n} de ${cards.length} exemplos`; }
  updateResultLabel(cards.length);
  filterBtns.forEach((btn) => btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    const f = btn.dataset.filter; let visible = 0;
    cards.forEach((card) => {
      const show = f === "all" || card.dataset.category === f;
      if (show) visible++;
      if (prefersReduced) { card.hidden = !show; return; }
      card.classList.add("is-filtering");
      setTimeout(() => { card.hidden = !show; card.classList.remove("is-filtering"); if (show) { card.classList.add("is-visible"); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add("is-visible"))); } }, 180);
    });
    updateResultLabel(visible);
    if (emptyMsg) emptyMsg.hidden = visible !== 0;
  }));

  /* Simulador */
  const NICHE = {
    comida:   { costPerChat: 6,  closeRate: 0.35, label: "Restaurante / Delivery" },
    beleza:   { costPerChat: 7,  closeRate: 0.40, label: "Beleza / Barbearia" },
    lojas:    { costPerChat: 5,  closeRate: 0.22, label: "Loja / Varejo" },
    servicos: { costPerChat: 9,  closeRate: 0.30, label: "Serviços / Academia" },
  };
  const simNiche = $("#simNiche"), simDaily = $("#simDaily"), simTicket = $("#simTicket");
  if (simNiche && simDaily && simTicket) {
    const outDaily = $("#simDailyOut"), outTicket = $("#simTicketOut");
    const elSpend = $("#simSpend"), elChats = $("#simChats"), elSales = $("#simSales"), elRevenue = $("#simRevenue"), elRoi = $("#simRoi"), simCta = $("#simCta");
    const animNums = {};
    function tween(key, el, to, format) {
      if (prefersReduced) { el.textContent = format(to); return; }
      const from = animNums[key] || 0, start = performance.now(), dur = 500;
      (function tick(now) { const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3), v = from + (to - from) * e; el.textContent = format(v); if (p < 1) requestAnimationFrame(tick); else animNums[key] = to; })(start);
    }
    function setFill(input) { const p = ((input.value - input.min) / (input.max - input.min)) * 100; input.style.setProperty("--fill", p + "%"); }
    function calc() {
      setFill(simDaily); setFill(simTicket);
      const daily = Number(simDaily.value), ticket = Number(simTicket.value), cfg = NICHE[simNiche.value] || NICHE.comida;
      const spend = daily * 30, chats = Math.round(spend / cfg.costPerChat), sales = Math.round(chats * cfg.closeRate), revenue = sales * ticket;
      outDaily.textContent = fmtBRL(daily) + "/dia"; outTicket.textContent = fmtBRL(ticket);
      elSpend.textContent = fmtBRL(spend);
      tween("chats", elChats, chats, (v) => Math.round(v).toLocaleString("pt-BR"));
      tween("sales", elSales, sales, (v) => Math.round(v).toLocaleString("pt-BR"));
      tween("revenue", elRevenue, revenue, (v) => fmtBRL(Math.round(v)));
      elRoi.textContent = spend > 0 ? `≈ ${(revenue / spend).toFixed(1).replace(".", ",")}× o investimento em anúncios (estimativa)` : "";
      const msg = `Olá, fiz a simulação no seu site: ramo ${cfg.label}, investiria ${fmtBRL(daily)}/dia, ticket ${fmtBRL(ticket)}. Quero uma estimativa real para minha cidade.`;
      simCta.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
    [simNiche, simDaily, simTicket].forEach((el) => { el.addEventListener("input", calc); el.addEventListener("change", calc); });
    calc();
  }

  /* FAQ acordeão animado */
  $$(".faq-item").forEach((item) => {
    const btn = $(".faq-q", item), panel = $(".faq-a", item);
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      $$(".faq-item.is-open").forEach((o) => { o.classList.remove("is-open"); $(".faq-a", o).style.maxHeight = "0px"; $(".faq-q", o).setAttribute("aria-expanded", "false"); });
      if (!isOpen) { item.classList.add("is-open"); panel.style.maxHeight = panel.scrollHeight + "px"; btn.setAttribute("aria-expanded", "true"); }
    });
  });
  // abre o primeiro
  const firstFaq = $(".faq-item"); if (firstFaq) { firstFaq.classList.add("is-open"); const p = $(".faq-a", firstFaq); p.style.maxHeight = p.scrollHeight + "px"; $(".faq-q", firstFaq).setAttribute("aria-expanded", "true"); }

  /* Carrossel de depoimentos */
  const tTrack = $("#testiTrack"), tDots = $("#testiDots");
  if (tTrack) {
    const slides = $$(".testi", tTrack); let cur = 0, timer;
    slides.forEach((_, i) => { const d = document.createElement("button"); d.type = "button"; d.setAttribute("aria-label", "Depoimento " + (i + 1)); d.addEventListener("click", () => go(i, true)); tDots.appendChild(d); });
    const dots = $$("button", tDots);
    function go(i, manual) { cur = (i + slides.length) % slides.length; tTrack.style.transform = `translateX(-${cur * 100}%)`; dots.forEach((d, di) => d.classList.toggle("is-active", di === cur)); if (manual) restart(); }
    function restart() { clearInterval(timer); if (!prefersReduced) timer = setInterval(() => go(cur + 1), 5500); }
    $("#testiPrev")?.addEventListener("click", () => go(cur - 1, true));
    $("#testiNext")?.addEventListener("click", () => go(cur + 1, true));
    // swipe
    let sx = null;
    tTrack.addEventListener("touchstart", (e) => sx = e.touches[0].clientX, { passive: true });
    tTrack.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1), true); sx = null; }, { passive: true });
    go(0); restart();
  }

  /* Formulário -> WhatsApp */
  const leadForm = $("#leadForm");
  if (leadForm) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#leadName").value.trim(), niche = $("#leadNiche").value, city = $("#leadCity").value.trim();
      const biz = $("#leadBiz").value.trim(), goal = $("#leadGoal").value, extra = $("#leadMsg").value.trim();
      const err = $("#leadError");
      if (!name || !niche || !city) {
        err.hidden = false; err.textContent = "Preencha seu nome, ramo e cidade para montarmos seu orçamento.";
        showToast("Faltam nome, ramo e cidade para continuar.", true);
        (!name ? $("#leadName") : !niche ? $("#leadNiche") : $("#leadCity")).focus();
        return;
      }
      err.hidden = true;
      const lines = ["Olá, vim do site da BrunoDev e quero um orçamento.", "", `Nome: ${name}`, biz ? `Negócio: ${biz}` : null, `Ramo: ${niche}`, `Cidade: ${city}`, `Quero: ${goal}`, extra ? `Sobre meu negócio: ${extra}` : null].filter(Boolean);
      showToast("Abrindo seu WhatsApp com a mensagem pronta…");
      setTimeout(() => window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener"), 450);
    });
  }

  /* Cliques no WhatsApp (preparado p/ Pixel/GA) */
  $$('a[href*="wa.me"]').forEach((link) => link.addEventListener("click", () => {
    // if (window.fbq) fbq("track", "Contact");
    // if (window.gtag) gtag("event", "click_whatsapp");
    console.debug("[BrunoDev] clique no WhatsApp:", link.href);
  }));

  /* Teclado: setas no carrossel quando focado */
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" && document.activeElement?.closest(".testimonials")) $("#testiNext")?.click();
    if (e.key === "ArrowLeft" && document.activeElement?.closest(".testimonials")) $("#testiPrev")?.click();
  });
})();
