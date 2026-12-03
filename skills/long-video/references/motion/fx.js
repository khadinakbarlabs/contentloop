// extra motion layer, inlined into index.html after the main cues by make.mjs.
// Needs: tl, gsap, CUES, rootEl, centre(), FX = { total, scenes: [[id, at, end, hasVid, last]], vids: [[id, x, y, w, h, at, dur, raw]], dings: [[sel, t]] }
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // 1. living background: two soft colour glows drift, film grain shimmers
  tl.fromTo("#glow1", { x: 0, y: 0, scale: 1 }, { x: 520, y: 160, scale: 1.25, duration: FX.total / 2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);
  tl.fromTo("#glow2", { x: 0, y: 0, scale: 1.2 }, { x: -480, y: -140, scale: 0.9, duration: FX.total / 2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);
  tl.fromTo("#grain", { backgroundPosition: "0px 0px" }, { backgroundPosition: "1800px 1200px", duration: FX.total, ease: "steps(" + Math.round(FX.total * 12) + ")" }, 0);

  // 2. headlines reveal word by word from a mask, last word gets a hand-drawn underline
  for (const [id, at] of FX.scenes) {
    const sc = $("#" + id + " .in");
    for (const el of $$(".h1, .sideh, .title, .big, .step", sc)) {
      if (el.children.length || !el.textContent.trim()) continue;
      el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span class="wi">${w}</span></span>`).join(" ");
      tl.fromTo($$(".wi", el), { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: 0.55, stagger: 0.055, ease: "expo.out", immediateRender: at > 0.3 }, at + 0.08);
    }
    const h = $(".h1", sc);
    const ws = h ? $$(".w", h) : [], last = ws[ws.length - 1];
    if (last) {
      const [cx, cy] = centre(last), w = last.offsetWidth + 20, y = cy + last.offsetHeight / 2 - 4;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "swash"); svg.setAttribute("viewBox", `0 0 ${w} 30`);
      svg.style.cssText = `left:${cx - w / 2}px;top:${y}px;width:${w}px;height:30px`;
      svg.innerHTML = `<path d="M6 20 C ${w * 0.25} 6, ${w * 0.55} 28, ${w - 6} 10" />`;
      sc.appendChild(svg);
      const len = w * 1.15;
      tl.fromTo(svg.firstChild, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", immediateRender: at > 0.3 }, at + 0.55);
    }
    const k = $(".k", sc);
    if (k) tl.fromTo(k, { x: -40, opacity: 0, skewX: -12 }, { x: 0, skewX: 0, opacity: 1, duration: 0.6, ease: "expo.out", immediateRender: at > 0.3 }, at + 0.02);
  }

  // 3. section cards: rotating sun rays + giant ghost step number behind the title
  for (const [id, at, end] of FX.scenes) {
    const sc = $("#" + id + " .in");
    if (!$(".title", sc) && !($(".step", sc) && $(".big", sc))) continue;
    const rays = document.createElement("div"); rays.className = "rays"; sc.prepend(rays);
    tl.fromTo(rays, { scale: 0.3, rotation: -20, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.8, ease: "expo.out", immediateRender: false }, at + 0.05);
    tl.to(rays, { rotation: 25, duration: Math.max(0.5, end - at - 0.9), ease: "none" }, at + 0.85);
    const m = (($(".step", sc) || {}).textContent || "").match(/Step (\d)/);
    if (m) {
      const g = document.createElement("div"); g.className = "ghost"; g.textContent = m[1]; sc.prepend(g);
      tl.fromTo(g, { scale: 2.2, opacity: 0, rotationY: -70, transformPerspective: 1600 }, { scale: 1, opacity: 1, rotationY: 0, duration: 0.9, ease: "expo.out", immediateRender: false }, at + 0.1);
      tl.to(g, { x: -40, duration: Math.max(0.5, end - at - 1.1), ease: "none" }, at + 1);
    }
  }

  // 4. phones pop in with a swing and float; the video inside moves with the frame
  for (const [id, at, end] of FX.scenes) {
    for (const ph of $$("#" + id + " .ph")) {
      const x = ph.offsetLeft, y = ph.offsetTop;
      const v = FX.vids.find((q) => !q[7] && Math.abs(q[1] - 8 - x) < 2 && Math.abs(q[2] - 8 - y) < 2 && q[5] < end - 0.2 && q[5] + q[6] > at + 0.2);
      if (!v && ph.closest(".x")) continue;
      const els = v ? [ph, document.getElementById(v[0])] : [ph];
      const t0 = v ? Math.max(at, v[5]) : at, t1 = v ? Math.min(end, v[5] + v[6]) : end;
      if (t0 > 0.3) tl.fromTo(els, { scale: 0.72, rotation: -5 }, { scale: 1, rotation: 0, duration: 0.65, ease: "back.out(1.7)", immediateRender: false }, t0 + 0.02);
      const n = Math.max(1, Math.floor((t1 - t0 - 0.8) / 1.4)), reps = n % 2 ? n : n - 1;
      if (t1 - t0 > 2.4) tl.fromTo(els, { y: 0 }, { y: -12, duration: (t1 - t0 - 0.9) / (reps + 1), ease: "sine.inOut", yoyo: true, repeat: reps, immediateRender: false }, t0 + 0.7);
    }
  }

  // 5. screen recordings: slow camera push into the chat, kept inside the window
  for (const [vid, , , w, h, at, dur, raw] of FX.vids) {
    if (!raw) continue;
    const el = document.getElementById(vid), ox = w / 2, oy = h * 0.62, o = { s: 1 };
    el.style.transformOrigin = `${ox}px ${oy}px`;
    const set = () => { const k = 1 - 1 / o.s; el.style.transform = `scale(${o.s})`; el.style.clipPath = `inset(${oy * k}px ${(w - ox) * k}px ${(h - oy) * k}px ${ox * k}px round 0 0 ${16 / o.s}px ${16 / o.s}px)`; };
    tl.fromTo(o, { s: 1 }, { s: 1 + Math.min(0.16, 0.05 + dur * 0.012), duration: dur, ease: "sine.inOut", onUpdate: set, immediateRender: false }, at);
  }

  // 6. cards and windows flip in in 3D instead of sliding
  for (const [sel, t, kind] of CUES) {
    if (kind !== "up") continue;
    const el = $(sel);
    if (!el || !el.matches(".card, .app")) continue;
    tl.fromTo(sel, { opacity: 0, rotationY: -48, x: -50, transformPerspective: 1400, transformOrigin: "left center" }, { opacity: 1, rotationY: 0, x: 0, duration: 0.75, ease: "expo.out", immediateRender: false }, Math.max(0, t - 0.1));
  }

  // 7. light sweeps across every chip that pops in
  for (const [sel, t, kind] of CUES) {
    if (kind !== "pop" && kind !== "slam") continue;
    const el = $(sel);
    if (!el) continue;
    for (const c of el.matches(".chip") ? [el] : $$(".chip", el)) {
      const s = document.createElement("span"); s.className = "shine"; c.appendChild(s);
      tl.fromTo(s, { xPercent: -160 }, { xPercent: 260, duration: 0.7, ease: "power2.inOut", immediateRender: false }, t + 0.4);
    }
  }

  // 8. confetti on every "ding" moment
  const COL = ["#f2541b", "#17140f", "#1f9d68", "#ffc531", "#4b7bec"];
  FX.dings.forEach(([sel, t], n) => {
    const el = $(sel);
    if (!el) return;
    const [cx, cy] = centre(el), r = rng(n * 977 + 13);
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("div"); p.className = "conf";
      p.style.cssText = `left:${cx - 7}px;top:${cy - 7}px;background:${COL[i % 5]};border-radius:${i % 3 ? "3px" : "50%"}`;
      rootEl.appendChild(p);
      const a = (i / 16) * Math.PI * 2 + r() * 0.5, d = 140 + r() * 160;
      tl.fromTo(p, { x: 0, y: 0, opacity: 1, rotation: 0, scale: 0.6 + r() * 0.8 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 60, rotation: r() * 540, duration: 0.42, ease: "power3.out", immediateRender: false }, t + 0.05)
        .to(p, { y: "+=170", opacity: 0, duration: 0.7, ease: "power1.in" }, t + 0.47);
    }
  });

  // 9. scenes without video leave with a short lift and fade (no hard cut)
  for (const [id, at, end, hasVid, last] of FX.scenes) {
    if (hasVid || last || end - at < 2) continue;
    tl.to("#" + id + " .in", { opacity: 0, y: -26, duration: 0.2, ease: "power2.in" }, end - 0.21);
  }
})();
