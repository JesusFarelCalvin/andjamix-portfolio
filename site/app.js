(() => {
  const C = window.CONFIG;
  if (!C) return;

  const $ = (sel) => document.querySelector(sel);
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // Elements
  const loaderEl = $("#loader");
  const loaderBar = $("#loader-bar");
  const loaderPercent = $("#loader-percent");
  const video = $("#film");
  const filmMover = $("#film-mover");
  const scrollTrack = $("#scroll-track");
  const topProgress = $("#top-progress");
  const scrollHint = $("#scroll-hint");
  const navLinksEl = $("#nav-links");
  const contactFrameWrap = $("#contact-frame-wrap");
  const contactFrameRect = $("#contact-frame-rect");
  const resumeCard = $("#resume-card");
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightbox-img");
  const lightboxTitle = $("#lightbox-title");
  const lightboxDesc = $("#lightbox-desc");

  let segmentRanges = [];
  let holdScrollTargets = {};
  let maxScroll = 1;
  let targetTime = 0;
  let playhead = 0;
  let videoReady = false;
  let contactPerimeter = 1800;

  const workCards = [];
  const skillChips = [];
  const navButtons = {};
  const sectionEls = {};

  // ---------- 1. POPULATE DOM FROM CONFIG ----------
  function populateContent() {
    $("#loader-name").textContent = C.name;
    $("#loader-role").textContent = C.role;
    $("#nav-brand").textContent = C.brand;
    $("#scroll-hint-text").textContent = C.scrollHint;

    // Nav
    C.nav.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-btn";
      btn.textContent = item.label;
      btn.dataset.target = item.target;
      btn.addEventListener("click", () => scrollToSection(item.target));
      navLinksEl.appendChild(btn);
      navButtons[item.target] = btn;
    });

    // Intro
    $("#intro-greeting").textContent = C.greeting;
    const titleEl = $("#intro-title");
    titleEl.innerHTML =
      `<span class="line-1">${escapeHtml(C.nameLines[0])}</span>` +
      `<span class="line-2">${escapeHtml(C.nameLines[1])}</span>`;
    $("#intro-role").textContent = `${C.role} · ${C.alias}`;
    $("#intro-status-text").textContent = C.status;

    // About
    $("#about-eyebrow").textContent = C.about.eyebrow;
    $("#about-title").textContent = C.about.title;
    $("#about-text").textContent = C.about.text;
    const statsEl = $("#about-stats");
    C.about.stats.forEach((s) => {
      const div = document.createElement("div");
      div.innerHTML = `<div class="stat-value">${escapeHtml(s.value)}</div><div class="stat-label">${escapeHtml(s.label)}</div>`;
      statsEl.appendChild(div);
    });

    // Work (ALL 8 images from site/media/)
    $("#work-eyebrow").textContent = C.work.eyebrow;
    $("#work-title").textContent = C.work.title;
    const workGrid = $("#work-grid");
    C.work.projects.forEach((proj) => {
      const encodedSrc = encodeURI(proj.image);
      const card = document.createElement("article");
      card.className = "work-card";
      card.innerHTML = `
        <div class="work-thumb">
          <img src="${encodedSrc}" alt="${escapeHtml(proj.title)}" loading="lazy" />
        </div>
        <div class="work-meta">
          <h3 class="work-card-title">${escapeHtml(proj.title)}</h3>
          <div class="work-card-tags">${escapeHtml(proj.tags)}</div>
          <p class="work-card-desc">${escapeHtml(proj.description)}</p>
        </div>
      `;
      card.addEventListener("click", () => openLightbox(encodedSrc, proj.title, `${proj.tags} — ${proj.description}`));
      workGrid.appendChild(card);
      workCards.push(card);
    });

    // Skills
    $("#skills-eyebrow").textContent = C.skills.eyebrow;
    $("#skills-title").textContent = C.skills.title;
    const skillsCloud = $("#skills-cloud");
    C.skills.items.forEach((skill) => {
      const chip = document.createElement("span");
      chip.className = "skill-chip";
      chip.textContent = skill;
      skillsCloud.appendChild(chip);
      skillChips.push(chip);
    });

    // Resume
    $("#resume-eyebrow").textContent = C.resume.eyebrow;
    $("#resume-title").textContent = C.resume.title;
    $("#resume-subtitle").textContent = C.resume.subtitle;
    const expEl = $("#resume-experience");
    C.resume.experience.forEach((e) => {
      const div = document.createElement("div");
      div.innerHTML = `
        <p class="paper-item-title">${escapeHtml(e.role)}</p>
        <p class="paper-item-meta">${escapeHtml(e.org)} · ${escapeHtml(e.period)}</p>
        <p class="paper-item-desc">${escapeHtml(e.detail)}</p>
      `;
      expEl.appendChild(div);
    });
    const eduEl = $("#resume-education");
    C.resume.education.forEach((ed) => {
      const div = document.createElement("div");
      div.innerHTML = `
        <p class="paper-item-title">${escapeHtml(ed.title)}</p>
        <p class="paper-item-meta">${escapeHtml(ed.period)}</p>
      `;
      eduEl.appendChild(div);
    });
    const dlLink = $("#resume-download");
    dlLink.href = encodeURI(C.media.resumePdf);
    $("#resume-download-label").textContent = C.resume.downloadLabel;

    // Contact & Footer
    $("#contact-eyebrow").textContent = C.contact.eyebrow;
    $("#contact-title").textContent = C.contact.title;
    $("#contact-subtitle").textContent = C.contact.subtitle;
    const contactLinksEl = $("#contact-links");
    const footerLinksEl = $("#footer-links");
    $("#footer-note").textContent = C.contact.footerNote || C.name;
    C.contact.links.forEach((lnk) => {
      const a = document.createElement("a");
      a.className = "contact-link";
      a.href = lnk.href;
      if (lnk.href.startsWith("http")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.innerHTML = `
        <span class="contact-link-label">${escapeHtml(lnk.label)}</span>
        <span>${escapeHtml(lnk.value)}</span>
      `;
      contactLinksEl.appendChild(a);

      const fa = document.createElement("a");
      fa.href = lnk.href;
      fa.textContent = lnk.label;
      if (lnk.href.startsWith("http")) {
        fa.target = "_blank";
        fa.rel = "noopener noreferrer";
      }
      footerLinksEl.appendChild(fa);
    });

    // Section refs
    document.querySelectorAll(".scene").forEach((el) => {
      sectionEls[el.dataset.section] = el;
    });

    // SVG contact rect perimeter
    if (contactFrameRect && typeof contactFrameRect.getTotalLength === "function") {
      contactPerimeter = contactFrameRect.getTotalLength();
      contactFrameRect.style.strokeDasharray = `${contactPerimeter}`;
      contactFrameRect.style.strokeDashoffset = `${contactPerimeter}`;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- 2. LIGHTBOX ----------
  function openLightbox(src, title, desc) {
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  $("#lightbox-close").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // ---------- 3. SCROLL LAYOUT & SEGMENT MAPPING ----------
  function buildScrollTrack() {
    const vh = window.innerHeight;
    let cursor = 0;
    segmentRanges = [];
    holdScrollTargets = {};

    C.segments.forEach((seg) => {
      const px = seg.h * vh;
      const range = {
        fromT: seg.t[0],
        toT: seg.t[1],
        startY: cursor,
        endY: cursor + px,
        id: seg.id || null
      };
      segmentRanges.push(range);
      if (seg.id) {
        if (seg.id === "intro") {
          holdScrollTargets[seg.id] = 0;
        } else if (seg.id === "work") {
          holdScrollTargets[seg.id] = cursor + px * 0.82;
        } else if (seg.id === "contact") {
          holdScrollTargets[seg.id] = cursor + px * 0.75;
        } else {
          holdScrollTargets[seg.id] = cursor + px * 0.45;
        }
      }
      cursor += px;
    });

    scrollTrack.style.height = `${Math.round(cursor + vh)}px`;
    maxScroll = Math.max(1, cursor);
  }

  function scrollToSection(id) {
    const y = holdScrollTargets[id];
    if (typeof y === "number") {
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  function getScrollMappedTime(scrollY) {
    for (let i = 0; i < segmentRanges.length; i++) {
      const seg = segmentRanges[i];
      if (scrollY <= seg.endY || i === segmentRanges.length - 1) {
        const span = Math.max(1, seg.endY - seg.startY);
        const p = clamp((scrollY - seg.startY) / span, 0, 1);
        return lerp(seg.fromT, seg.toT, p);
      }
    }
    return 0;
  }

  function getSegmentProgress(id, scrollY) {
    const seg = segmentRanges.find((s) => s.id === id);
    if (!seg) return 0;
    const span = Math.max(1, seg.endY - seg.startY);
    return clamp((scrollY - seg.startY) / span, 0, 1);
  }

  // ---------- 4. VIDEO PRELOAD (FETCH + PROGRESS -> BLOB URL) ----------
  async function loadFilm() {
    const isMobile = window.innerWidth <= 760;
    const srcUrl = isMobile ? C.media.mobileVideo : C.media.desktopVideo;

    const finishLoader = () => {
      loaderBar.style.width = "100%";
      loaderPercent.textContent = "100%";
      setTimeout(() => loaderEl.classList.add("is-done"), 220);
    };

    try {
      const res = await fetch(srcUrl);
      if (!res.ok || !res.body) throw new Error("Stream unavailable");

      const total = Number(res.headers.get("Content-Length")) || 0;
      const reader = res.body.getReader();
      const chunks = [];
      let loaded = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.byteLength;
        if (total > 0) {
          const pct = Math.min(99, Math.round((loaded / total) * 100));
          loaderBar.style.width = `${pct}%`;
          loaderPercent.textContent = `${pct}%`;
        } else {
          const fakePct = Math.min(95, Math.round(loaded / 80000));
          loaderBar.style.width = `${fakePct}%`;
          loaderPercent.textContent = `${fakePct}%`;
        }
      }

      const blob = new Blob(chunks, { type: "video/mp4" });
      const blobUrl = URL.createObjectURL(blob);
      video.src = blobUrl;
      video.load();
      video.addEventListener("loadedmetadata", () => {
        videoReady = true;
        finishLoader();
      }, { once: true });
      // Safety timeout if loadedmetadata already fired
      if (video.readyState >= 1) {
        videoReady = true;
        finishLoader();
      }
    } catch (_) {
      // Fallback: plain src
      video.src = srcUrl;
      video.load();
      video.addEventListener("canplay", () => {
        videoReady = true;
        finishLoader();
      }, { once: true });
      setTimeout(finishLoader, 1200);
    }
  }

  // iOS touch unlock: play() then pause() on first touch so seeking works
  window.addEventListener(
    "touchstart",
    () => {
      if (!video) return;
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          video.pause();
        }).catch(() => {});
      }
    },
    { once: true, passive: true }
  );

  // ---------- 5. PLACEMENT + SECTION WINDOWS ----------
  function computePlacementX(t) {
    const kfs = C.placementKeyframes;
    if (t <= kfs[0].t) return kfs[0].x;
    for (let i = 0; i < kfs.length - 1; i++) {
      const a = kfs[i];
      const b = kfs[i + 1];
      if (t <= b.t) {
        const p = clamp((t - a.t) / Math.max(0.001, b.t - a.t), 0, 1);
        const eased = p * p * (3 - 2 * p);
        return lerp(a.x, b.x, eased);
      }
    }
    return kfs[kfs.length - 1].x;
  }

  function windowOpacity(t, win) {
    const [inStart, fullStart, fullEnd, outEnd] = win;
    if (t < inStart || t > outEnd) return 0;
    if (t < fullStart) {
      return clamp((t - inStart) / Math.max(0.01, fullStart - inStart), 0, 1);
    }
    if (t > fullEnd) {
      return 1 - clamp((t - fullEnd) / Math.max(0.01, outEnd - fullEnd), 0, 1);
    }
    return 1;
  }

  function updateUI(scrollY, t) {
    const scrollRatio = clamp(scrollY / maxScroll, 0, 1);
    topProgress.style.width = `${(scrollRatio * 100).toFixed(2)}%`;

    if (scrollY > 36) {
      scrollHint.classList.add("is-hidden");
    } else {
      scrollHint.classList.remove("is-hidden");
    }

    // Desktop film horizontal shift
    if (window.innerWidth > 760) {
      const xVw = computePlacementX(t);
      filmMover.style.setProperty("--film-x", `${xVw.toFixed(2)}vw`);
      contactFrameWrap.style.setProperty("--film-x", `${xVw.toFixed(2)}vw`);
    }

    // Section opacities & active nav
    let activeId = "intro";
    let bestOp = -1;

    Object.keys(C.windows).forEach((id) => {
      const op = windowOpacity(t, C.windows[id]);
      const el = sectionEls[id];
      if (!el) return;
      el.style.opacity = op.toFixed(3);
      el.classList.toggle("is-visible", op > 0.04);
      if (op > bestOp) {
        bestOp = op;
        activeId = id;
      }
    });

    Object.keys(navButtons).forEach((id) => {
      navButtons[id].classList.toggle("is-active", id === activeId);
    });

    // Work cards fly in one by one from the laptop side during Work hold
    const workP = getSegmentProgress("work", scrollY);
    const totalCards = workCards.length;
    workCards.forEach((card, idx) => {
      const start = (idx / totalCards) * 0.56;
      const local = clamp((workP - start) / 0.22, 0, 1);
      const eased = 1 - Math.pow(1 - local, 3);
      const tx = lerp(-36, 0, eased);
      const ty = lerp(18, 0, eased);
      const ry = lerp(-16, 0, eased);
      const sc = lerp(0.88, 1, eased);
      card.style.opacity = eased.toFixed(3);
      card.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    });

    // Skills chips appear one by one (scale + blur)
    const skillsWin = C.windows.skills;
    const skillsP = clamp((t - skillsWin[0]) / Math.max(0.1, skillsWin[2] - skillsWin[0]), 0, 1);
    const totalSkills = skillChips.length;
    skillChips.forEach((chip, idx) => {
      const start = (idx / totalSkills) * 0.72;
      const local = clamp((skillsP - start) / 0.22, 0, 1);
      const eased = 1 - Math.pow(1 - local, 2);
      const sc = lerp(0.75, 1, eased);
      const blur = lerp(8, 0, eased);
      chip.style.opacity = eased.toFixed(3);
      chip.style.transform = `scale(${sc.toFixed(3)})`;
      chip.style.filter = `blur(${blur.toFixed(1)}px)`;
    });

    // Resume light paper card drops from top
    const resumeWin = C.windows.resume;
    const resumeIn = clamp((t - resumeWin[0]) / Math.max(0.1, resumeWin[1] - resumeWin[0]), 0, 1);
    const resumeDrop = lerp(-80, 0, 1 - Math.pow(1 - resumeIn, 3));
    resumeCard.style.transform = `translateY(${resumeDrop.toFixed(1)}px)`;

    // Contact SVG rounded frame draws around him
    const contactOp = windowOpacity(t, C.windows.contact);
    const contactP = getSegmentProgress("contact", scrollY);
    contactFrameWrap.style.opacity = contactOp.toFixed(3);
    const draw = clamp(contactP * 1.4, 0, 1);
    contactFrameRect.style.strokeDashoffset = `${(contactPerimeter * (1 - draw)).toFixed(1)}`;
  }

  // ---------- 6. ANIMATION LOOP ----------
  function tick() {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    targetTime = getScrollMappedTime(scrollY);
    playhead += (targetTime - playhead) * 0.16;

    if (videoReady && video.readyState >= 1 && !video.seeking) {
      if (Math.abs(playhead - video.currentTime) > 0.02) {
        video.currentTime = playhead;
      }
    }

    updateUI(scrollY, playhead);
    requestAnimationFrame(tick);
  }

  // ---------- INIT ----------
  populateContent();
  buildScrollTrack();
  window.addEventListener("resize", buildScrollTrack);
  loadFilm();
  requestAnimationFrame(tick);

  // ---------- 7. PWA SERVICE WORKER ----------
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
