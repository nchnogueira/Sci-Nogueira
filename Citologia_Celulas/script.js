/**
 * Sci-Nogueira — Citologia: Células Procariontes e Eucariontes
 * Controladores interativos com pranchas históricas, células animadas e close-up de organelas.
 */

(function () {
  const DATA = window.CITOLOGIA_DATA;
  if (!DATA) return;

  /* ---------- Tema claro/escuro ---------- */
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const root = document.documentElement;
      const isDark = root.getAttribute('data-theme') === 'dark';
      if (isDark) {
        root.removeAttribute('data-theme');
        try { localStorage.setItem('bnc-citologia-theme', 'light'); } catch (e) {}
      } else {
        root.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('bnc-citologia-theme', 'dark'); } catch (e) {}
      }
    });
  }

  /* ---------- Charada no Hero ---------- */
  const riddleBtn = document.getElementById('riddle-reveal-btn');
  const riddleAnswer = document.getElementById('riddle-answer');
  if (riddleBtn && riddleAnswer) {
    riddleBtn.addEventListener('click', () => {
      const isHidden = riddleAnswer.hidden;
      riddleAnswer.hidden = !isHidden;
      riddleBtn.setAttribute('aria-expanded', String(isHidden));
      riddleBtn.textContent = isHidden ? 'Ocultar resposta' : 'Revelar resposta';
    });
  }

  /* ---------- 1. Linha do tempo óptica com retratos e pranchas ---------- */
  const timelineTabs = document.getElementById('timeline-tabs');
  const timelinePanel = document.getElementById('timeline-panel');
  let activeTimelineId = DATA.timeline[0].id;

  function initTimeline() {
    timelineTabs.innerHTML = DATA.timeline
      .map((item) => {
        const thumb = item.portrait
          ? `<img class="timeline-thumb" src="${item.portrait.src}" alt="" loading="lazy" width="44" height="44" />`
          : `<span class="timeline-thumb-icon" aria-hidden="true">3×</span>`;
        return `
      <button
        type="button"
        role="tab"
        class="timeline-tab"
        aria-selected="${item.id === activeTimelineId}"
        data-id="${item.id}"
      >
        ${thumb}
        <span>
          <span class="timeline-year">${item.year}</span>
          <span class="timeline-name">${item.title}</span>
        </span>
      </button>`;
      })
      .join('');

    timelineTabs.querySelectorAll('.timeline-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTimelineId = btn.dataset.id;
        updateTimeline();
      });
    });

    updateTimeline();
  }

  function updateTimeline() {
    timelineTabs.querySelectorAll('.timeline-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.id === activeTimelineId));
    });

    const current = DATA.timeline.find((t) => t.id === activeTimelineId);

    if (current.pillars) {
      timelinePanel.innerHTML = `
        <h3>${current.title}</h3>
        <p class="timeline-sub">${current.year} (${current.subtitle})</p>
        <p style="margin:0; color: var(--ink-secondary); max-width: 72ch;">${current.summary}</p>
        <ul class="pillars-list">${current.pillars
          .map((p, i) => `<li><span class="pillar-idx">${i + 1}</span><span>${p}</span></li>`)
          .join('')}</ul>
      `;
      return;
    }

    timelinePanel.innerHTML = `
      <div class="timeline-content-grid">
        <div>
          <h3>${current.title}</h3>
          <p class="timeline-sub">${current.year} (${current.subtitle})</p>
          <p style="margin:0; color: var(--ink-secondary);">${current.summary}</p>
          <span class="timeline-highlight">${current.highlight}</span>
        </div>
        <div class="timeline-gallery">
          <figure class="plate-figure plate-figure--portrait">
            <img src="${current.portrait.src}" alt="${current.portrait.alt}" loading="lazy" />
            <figcaption>${current.portrait.caption}</figcaption>
          </figure>
          <figure class="plate-figure">
            <img src="${current.artifact.src}" alt="${current.artifact.alt}" loading="lazy" />
            <figcaption>${current.artifact.caption}</figcaption>
          </figure>
        </div>
      </div>
    `;
  }

  /* ---------- 2. Microscópio Virtual em Escala Real ---------- */
  const benchEl = document.getElementById('microscope-bench');
  const modeSwitch = document.getElementById('scope-mode-switch');
  const ocular = document.getElementById('ocular-stage');
  const ocularCrack = document.getElementById('ocular-crack');
  const zoomFormulaEl = document.getElementById('zoom-formula');
  const fovReadout = document.getElementById('fov-readout');
  const scaleLine = document.getElementById('scale-line');
  const scaleText = document.getElementById('scale-text');
  const sampleSizeReadout = document.getElementById('sample-size-readout');
  const scopeAlert = document.getElementById('scope-alert');
  const scopeAlertText = document.getElementById('scope-alert-text');
  const scopeAlertAction = document.getElementById('scope-alert-action');

  const sampleChips = document.getElementById('sample-chips');
  const simpleZoomGroup = document.getElementById('simple-zoom-group');
  const simpleZoomChips = document.getElementById('simple-zoom-chips');
  const simpleCenterBtn = document.getElementById('simple-center-btn');

  const labControlsGroup = document.getElementById('lab-controls-group');
  const ocularChips = document.getElementById('ocular-chips');
  const objectiveChips = document.getElementById('objective-chips');
  const lensFormulaBox = document.getElementById('lens-formula-box');

  const macroSlider = document.getElementById('macro-slider');
  const microSlider = document.getElementById('micro-slider');
  const macroVal = document.getElementById('macro-val');
  const microVal = document.getElementById('micro-val');
  const focusStatus = document.getElementById('focus-status');

  const lightSlider = document.getElementById('light-slider');
  const irisSlider = document.getElementById('iris-slider');
  const lightVal = document.getElementById('light-val');
  const irisVal = document.getElementById('iris-val');

  const oilToggle = document.getElementById('oil-toggle');
  const cleanSlideBtn = document.getElementById('clean-slide-btn');
  const stainBtn = document.getElementById('stain-toggle');

  const readoutTitle = document.getElementById('scope-readout-title');
  const readoutCaption = document.getElementById('scope-readout-caption');
  const readoutStain = document.getElementById('scope-readout-stain');
  const readoutOptical = document.getElementById('scope-readout-optical');
  const openLabBacteriaBtn = document.getElementById('open-lab-bacteria-btn');

  /* Diagrama físico sincronizado */
  const diagOcularLabel = document.getElementById('diag-ocular-label');
  const diagObjLabel = document.getElementById('diag-obj-label');
  const diagStageGroup = document.getElementById('diag-stage-group');
  const diagLightBeam = document.getElementById('diag-light-beam');
  const diagOilDrop = document.getElementById('diag-oil-drop');
  const diagIrisLeft = document.getElementById('diag-iris-left');
  const diagIrisRight = document.getElementById('diag-iris-right');
  const diagWdReadout = document.getElementById('diag-wd-readout');
  const diagOilReadout = document.getElementById('diag-oil-readout');

  const OBJ_SPECS = {
    4: { label: '4×', target: 30, tol: 6, wd: '18,0 mm', macroWarn: 999, macroCrack: 999, colorVar: 'var(--iso-4)' },
    10: { label: '10×', target: 48, tol: 4, wd: '6,5 mm', macroWarn: 999, macroCrack: 999, colorVar: 'var(--iso-10)' },
    40: { label: '40×', target: 68, tol: 2.4, wd: '0,6 mm', macroWarn: 74, macroCrack: 84, colorVar: 'var(--iso-40)' },
    100: { label: '100× óleo', target: 80, tol: 1.6, wd: '0,13 mm', macroWarn: 82, macroCrack: 90, colorVar: 'var(--iso-100)', needsOil: true },
  };
  const OCULAR_OPTIONS = [10, 15];
  const OBJ_OPTIONS = [4, 10, 40, 100];
  const SIMPLE_OBJ_OPTIONS = [4, 40];
  const SCALE_CANDIDATES = [1000, 500, 200, 100, 50, 20];
  const MAX_PAN_UM = 1200;

  let scopeMode = 'simple'; // 'simple' | 'lab'
  let currentSampleId = 'cebola';
  let ocularMag = 10;
  let objMag = 40;
  let stainOn = true;

  /* Estado exclusivo da Bancada de Laboratório */
  let labOcularMag = 10;
  let labObjMag = 40;
  let macroPos = 68;
  let microPos = 50;
  let lightLevel = 65;
  let irisLevel = 60;
  let oilOn = false;
  let slideCracked = false;

  let panX = 0;
  let panY = 0;
  let lastRenderedKey = '';
  let alertActionCallback = null;

  function hashNum(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function formatMag(n) {
    return `${n.toLocaleString('pt-BR')}×`;
  }

  function getActiveOcular() {
    return scopeMode === 'simple' ? 10 : labOcularMag;
  }

  function getActiveObj() {
    return scopeMode === 'simple' ? objMag : labObjMag;
  }

  function pickScaleBarUm(fovUm) {
    for (let i = 0; i < SCALE_CANDIDATES.length; i++) {
      const candidate = SCALE_CANDIDATES[i];
      const ratio = candidate / fovUm;
      if (ratio >= 0.15 && ratio <= 0.36) return candidate;
    }
    return Math.max(10, Math.round((fovUm * 0.22) / 10) * 10);
  }

  function clampPan() {
    panX = Math.max(-MAX_PAN_UM, Math.min(MAX_PAN_UM, panX));
    panY = Math.max(-MAX_PAN_UM, Math.min(MAX_PAN_UM, panY));
  }

  function buildSampleSvg(sampleId, stained) {
    const defs = [];
    const body = [];

    if (sampleId === 'cortica') {
      const wall = stained ? 'var(--micro-cork-wall-on)' : 'var(--micro-cork-wall-off)';
      const fill = stained ? 'var(--micro-cork-fill-on)' : 'var(--micro-cork-fill-off)';
      const tileW = 192;
      const tileH = 168;
      const cellW = 48;
      const cellH = 42;
      const tiles = [`<rect width="${tileW}" height="${tileH}" fill="${fill}" opacity="0.32"/>`];
      let seed = 11;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const w = 42 + hashNum(seed++) * 2.5;
          const h = 36 + hashNum(seed++) * 2.2;
          const baseX = c * cellW + (r % 2 ? cellW / 2 : 0) + (cellW - w) / 2;
          const baseY = r * cellH + (cellH - h) / 2;
          const xOffsets = [0];
          if (baseX < 2) xOffsets.push(tileW);
          if (baseX + w > tileW - 2) xOffsets.push(-tileW);
          xOffsets.forEach((dx) => {
            const x = (baseX + dx).toFixed(1);
            const y = baseY.toFixed(1);
            const iw = (w - 6.4).toFixed(1);
            const ih = (h - 6.4).toFixed(1);
            tiles.push(`
              <rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${fill}" stroke="${wall}" stroke-width="3.6"/>
              <rect x="${(baseX + dx + 3.2).toFixed(1)}" y="${(baseY + 3.2).toFixed(1)}" width="${iw}" height="${ih}" rx="4" fill="none" stroke="${wall}" stroke-width="0.9" opacity="0.45"/>
            `);
          });
        }
      }
      defs.push(`
        <pattern id="pat-cork" width="${tileW}" height="${tileH}" patternUnits="userSpaceOnUse">
          ${tiles.join('')}
        </pattern>
      `);
      body.push(`<rect x="-3200" y="-3200" width="6400" height="6400" fill="url(#pat-cork)" />`);
    } else if (sampleId === 'cebola') {
      const wall = stained ? 'var(--micro-onion-wall-on)' : 'var(--micro-onion-wall-off)';
      const fill = stained ? 'var(--micro-onion-fill-on)' : 'var(--micro-onion-fill-off)';
      const nuc = stained ? 'var(--micro-onion-nuc-on)' : 'var(--micro-onion-nuc-off)';
      const nucOp = stained ? 0.9 : 0.28;
      const nuclOp = stained ? 0.85 : 0.1;
      const tileW = 440;
      const tileH = 272;
      const cellW = 220;
      const cellH = 68;
      const tiles = [];
      let seed = 40;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          const baseX = c * cellW + (r % 2 ? cellW / 2 : 0) + 2;
          const baseY = r * cellH + 2;
          const nxOff = 36 + hashNum(seed++) * 144;
          const nyOff = 18 + hashNum(seed++) * 28;
          const xOffsets = [0];
          if (baseX < 2) xOffsets.push(tileW);
          if (baseX + 216 > tileW - 2) xOffsets.push(-tileW);
          xOffsets.forEach((dx) => {
            const x = baseX + dx;
            const nx = (x + nxOff).toFixed(1);
            const ny = (baseY + nyOff).toFixed(1);
            tiles.push(`
              <rect x="${x}" y="${baseY}" width="216" height="64" rx="8" fill="${fill}" stroke="${wall}" stroke-width="3.0"/>
              <rect x="${x + 4}" y="${baseY + 4}" width="208" height="56" rx="5" fill="none" stroke="${wall}" stroke-width="0.9" opacity="0.5"/>
              <ellipse cx="${nx}" cy="${ny}" rx="10" ry="8" fill="${nuc}" opacity="${nucOp}"/>
              <circle cx="${(x + nxOff + 1.5).toFixed(1)}" cy="${(baseY + nyOff - 0.8).toFixed(1)}" r="2.6" fill="var(--micro-onion-nucl)" opacity="${nuclOp}"/>
            `);
          });
        }
      }
      defs.push(`
        <pattern id="pat-onion" width="${tileW}" height="${tileH}" patternUnits="userSpaceOnUse">
          ${tiles.join('')}
        </pattern>
      `);
      body.push(`<rect x="-3200" y="-3200" width="6400" height="6400" fill="url(#pat-onion)" />`);
    } else if (sampleId === 'elodea') {
      const wall = stained ? 'var(--micro-elodea-wall-on)' : 'var(--micro-elodea-wall-off)';
      const fill = stained ? 'var(--micro-elodea-fill-on)' : 'var(--micro-elodea-fill-off)';
      const tileW = 192;
      const tileH = 168;
      const cellW = 96;
      const cellH = 42;
      const chloroOffsets = [
        [15, 9.5], [35, 9], [58, 9.5], [76, 12],
        [75, 27.5], [52, 29], [28, 28],
      ];
      const tiles = [];
      let seed = 90;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          const baseX = c * cellW + (r % 2 ? cellW / 2 : 0) + 2;
          const baseY = r * cellH + 2;
          const delay = (hashNum(seed++) * 7).toFixed(2);
          const nucX = (46 + (hashNum(seed++) - 0.5) * 14).toFixed(1);
          const nucY = (19 + (hashNum(seed++) - 0.5) * 5).toFixed(1);
          const nucOp = stained ? 0.58 : 0.16;
          const chloros = chloroOffsets
            .map(([ox, oy], idx) => {
              const rx = (2.7 + hashNum(seed + idx) * 0.5).toFixed(2);
              const ry = (1.7 + hashNum(seed + idx + 9) * 0.35).toFixed(2);
              return `<ellipse cx="${ox}" cy="${oy}" rx="${rx}" ry="${ry}" fill="var(--micro-elodea-chloro)" opacity="0.92"/>`;
            })
            .join('');
          seed += 11;

          const xOffsets = [0];
          if (baseX < 2) xOffsets.push(tileW);
          if (baseX + 92 > tileW - 2) xOffsets.push(-tileW);
          xOffsets.forEach((dx) => {
            tiles.push(`
              <g transform="translate(${baseX + dx} ${baseY})">
                <rect x="0" y="0" width="92" height="38" rx="4" fill="${fill}" stroke="${wall}" stroke-width="2.4"/>
                <rect x="6" y="6" width="80" height="26" rx="10" fill="var(--micro-elodea-vac)" opacity="0.45"/>
                <circle cx="${nucX}" cy="${nucY}" r="4.6" fill="var(--micro-elodea-nuc)" opacity="${nucOp}"/>
                <g class="anim-elodea" style="animation-delay:-${delay}s">${chloros}</g>
              </g>
            `);
          });
        }
      }
      defs.push(`
        <pattern id="pat-elodea" width="${tileW}" height="${tileH}" patternUnits="userSpaceOnUse">
          ${tiles.join('')}
        </pattern>
      `);
      body.push(`<rect x="-3200" y="-3200" width="6400" height="6400" fill="url(#pat-elodea)" />`);
    } else if (sampleId === 'animal') {
      const edge = stained ? 'var(--micro-animal-edge-on)' : 'var(--micro-animal-edge-off)';
      const fill = stained ? 'var(--micro-animal-fill-on)' : 'var(--micro-animal-fill-off)';
      const nuc = stained ? 'var(--micro-animal-nuc-on)' : 'var(--micro-animal-nuc-off)';
      const nucOp = stained ? 0.88 : 0.24;
      const nuclOp = stained ? 0.85 : 0.08;

      /* Pontos sutis de fundo na lâmina para dar noção real de movimento */
      let bgDots = '';
      for (let i = 0; i < 65; i++) {
        const dx = (hashNum(i * 3 + 5) - 0.5) * 4200;
        const dy = (hashNum(i * 3 + 6) - 0.5) * 4200;
        bgDots += `<circle cx="${dx.toFixed(0)}" cy="${dy.toFixed(0)}" r="3" fill="${edge}" opacity="0.16"/>`;
      }
      body.push(bgDots);

      const cells = [
        [0, -4, 0, 1.0], [54, -22, 22, 0.94], [-58, -18, -18, 0.98], [-32, 46, 35, 0.9],
        [44, 48, -28, 1.02], [-108, 32, 12, 0.95], [116, 20, -14, 0.92], [12, -88, 40, 0.96],
        [-78, -88, -32, 0.88], [94, -76, 15, 0.94], [148, -42, 48, 0.9], [-148, -46, -12, 0.92],
        [-10, 118, 8, 0.96], [88, 114, -40, 0.92], [-96, 112, 26, 0.9], [164, 92, 18, 0.9],
        [-168, 102, -24, 0.88], [218, -12, -30, 0.95], [-216, -2, 32, 0.94], [36, -164, -12, 0.96],
        [-54, -172, 28, 0.92], [144, -146, -22, 0.9], [-146, -142, 16, 0.92], [12, 198, -18, 0.96],
        [124, 190, 24, 0.9], [-118, 188, -16, 0.92], [248, -108, 10, 0.9], [-248, 116, -20, 0.92],
      ];

      cells.forEach(([cx, cy, rot, sc], i) => {
        const jx = (hashNum(i * 7 + 1) - 0.5) * 4;
        const jy = (hashNum(i * 7 + 2) - 0.5) * 3;
        body.push(`
          <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${sc})">
            <path d="M-26 -8 C-30 -24, -6 -30, 14 -24 C29 -19, 32 4, 22 18 C12 31, -18 28, -26 12 Z" fill="${fill}" fill-opacity="0.72" stroke="${edge}" stroke-width="1.6"/>
            <path d="M-16 -12 C-8 -18, 8 -14, 14 -6" fill="none" stroke="${edge}" stroke-width="0.6" opacity="0.45"/>
            <circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="5.6" fill="${nuc}" opacity="${nucOp}"/>
            <circle cx="${(jx + 1.2).toFixed(1)}" cy="${(jy - 0.8).toFixed(1)}" r="1.7" fill="var(--micro-animal-nucl)" opacity="${nuclOp}"/>
            <circle cx="-12" cy="8" r="1.1" fill="${edge}" opacity="0.35"/>
            <circle cx="13" cy="-9" r="0.9" fill="${edge}" opacity="0.32"/>
            <circle cx="11" cy="11" r="1" fill="${edge}" opacity="0.28"/>
          </g>
        `);
      });
    } else {
      /* Bactérias em escala real: bacilos 3.5-4.8 x 1.1 µm, cocos r=0.65 µm */
      const wall = stained ? 'var(--micro-bact-wall-on)' : 'var(--micro-bact-wall-off)';
      const fill = stained ? 'var(--micro-bact-fill-on)' : 'var(--micro-bact-fill-off)';
      const bactOp = stained ? 0.94 : 0.34;

      /* Pontos sutis de esfregaço distante para orientação em 40x/100x */
      let smear = '';
      for (let i = 0; i < 95; i++) {
        const angle = hashNum(i * 5 + 1) * Math.PI * 2;
        const dist = 120 + hashNum(i * 5 + 2) * 820;
        const sx = Math.cos(angle) * dist;
        const sy = Math.sin(angle) * dist;
        smear += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="1.2" fill="${wall}" opacity="${(bactOp * 0.42).toFixed(2)}"/>`;
      }
      body.push(smear);

      /* Campo denso central (-110..+110 µm) nítido em 1.000x (fov 180 µm) */
      for (let i = 0; i < 64; i++) {
        const x = (hashNum(i * 11 + 3) - 0.5) * 210;
        const y = (hashNum(i * 11 + 4) - 0.5) * 210;
        const rot = hashNum(i * 11 + 5) * 360;
        const delay = (hashNum(i * 11 + 6) * 2.6).toFixed(2);
        const type = i % 5;

        let shape = '';
        if (type === 0 || type === 1 || type === 2) {
          /* Bacilo */
          const len = (3.4 + hashNum(i * 11 + 7) * 1.6).toFixed(2);
          shape = `<rect x="${(-len / 2).toFixed(2)}" y="-0.62" width="${len}" height="1.24" rx="0.62" fill="${fill}" stroke="${wall}" stroke-width="0.34" opacity="${bactOp}"/>`;
        } else if (type === 3) {
          /* Diplococos / cadeia curta de cocos */
          shape = `
            <g fill="${fill}" stroke="${wall}" stroke-width="0.32" opacity="${bactOp}">
              <circle cx="-0.7" cy="0" r="0.66"/>
              <circle cx="0.7" cy="0" r="0.66"/>
              ${i % 10 === 3 ? '<circle cx="2.05" cy="0.15" r="0.64"/>' : ''}
            </g>`;
        } else {
          /* Espirilo fino */
          shape = `<path d="M-3.0 0 C-1.8 -1.2, -0.6 1.2, 0.6 0 C1.8 -1.2, 2.8 0.9, 3.3 0" fill="none" stroke="${wall}" stroke-width="0.52" stroke-linecap="round" opacity="${bactOp}"/>`;
        }

        body.push(`
          <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})">
            <g class="anim-bact" style="animation-delay:-${delay}s">${shape}</g>
          </g>
        `);
      }
    }

    return `<svg class="ocular-svg" viewBox="-225 -225 450 450" aria-label="Campo microscópico de ${sampleId}">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${body.join('')}</svg>`;
  }

  function showAlert(message, isDanger, actionLabel, onAction) {
    if (!message) {
      scopeAlert.hidden = true;
      scopeAlert.classList.remove('is-danger');
      scopeAlertAction.hidden = true;
      alertActionCallback = null;
      return;
    }
    scopeAlert.hidden = false;
    scopeAlert.classList.toggle('is-danger', Boolean(isDanger));
    scopeAlertText.textContent = message;
    if (actionLabel && typeof onAction === 'function') {
      scopeAlertAction.hidden = false;
      scopeAlertAction.textContent = actionLabel;
      alertActionCallback = onAction;
    } else {
      scopeAlertAction.hidden = true;
      alertActionCallback = null;
    }
  }

  function initMicroscope() {
    /* Modo Simples / Laboratório */
    modeSwitch.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        scopeMode = btn.dataset.mode;
        updateMicroscope();
      });
    });

    /* Amostras (5 chips) */
    sampleChips.innerHTML = DATA.samples
      .map(
        (s) =>
          `<button type="button" class="chip" aria-pressed="${s.id === currentSampleId}" data-sample="${s.id}">${s.label}</button>`
      )
      .join('');

    sampleChips.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (currentSampleId !== btn.dataset.sample) {
          currentSampleId = btn.dataset.sample;
          panX = 0;
          panY = 0;
          slideCracked = false;
          oilOn = false;
        }
        updateMicroscope();
      });
    });

    /* Modo Simples: 40x e 400x */
    simpleZoomChips.innerHTML = SIMPLE_OBJ_OPTIONS.map((obj) => {
      const total = 10 * obj;
      return `<button type="button" class="chip" aria-pressed="${obj === objMag}" data-simple-obj="${obj}">${formatMag(total)} (10× × ${obj}×)</button>`;
    }).join('');

    simpleZoomChips.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        objMag = Number(btn.dataset.simpleObj);
        updateMicroscope();
      });
    });

    /* Modo Lab: Ocular 10x / 15x */
    ocularChips.innerHTML = OCULAR_OPTIONS.map(
      (oc) => `<button type="button" class="chip" aria-pressed="${oc === labOcularMag}" data-ocular="${oc}">${oc}×</button>`
    ).join('');

    ocularChips.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        labOcularMag = Number(btn.dataset.ocular);
        updateMicroscope();
      });
    });

    /* Modo Lab: Objetivas 4x, 10x, 40x, 100x óleo */
    objectiveChips.innerHTML = OBJ_OPTIONS.map((obj) => {
      const spec = OBJ_SPECS[obj];
      return `<button type="button" class="chip" aria-pressed="${obj === labObjMag}" data-obj="${obj}"><span class="iso-dot" style="background:${spec.colorVar}" aria-hidden="true"></span>${spec.label}</button>`;
    }).join('');

    objectiveChips.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => selectLabObjective(Number(btn.dataset.obj)));
    });

    /* Diagrama SVG clicável */
    document.querySelectorAll('.diag-obj').forEach((el) => {
      const handler = () => selectLabObjective(Number(el.dataset.obj));
      el.addEventListener('click', handler);
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handler();
        }
      });
    });

    /* Sliders de Foco e Iluminação */
    macroSlider.addEventListener('input', () => {
      macroPos = Number(macroSlider.value);
      const spec = OBJ_SPECS[labObjMag];
      if (!slideCracked && macroPos >= spec.macroCrack) {
        slideCracked = true;
      }
      updateMicroscope();
    });

    microSlider.addEventListener('input', () => {
      microPos = Number(microSlider.value);
      updateMicroscope();
    });

    lightSlider.addEventListener('input', () => {
      lightLevel = Number(lightSlider.value);
      updateMicroscope();
    });

    irisSlider.addEventListener('input', () => {
      irisLevel = Number(irisSlider.value);
      updateMicroscope();
    });

    /* Óleo de imersão e limpeza */
    oilToggle.addEventListener('click', () => {
      oilOn = !oilOn;
      updateMicroscope();
    });

    cleanSlideBtn.addEventListener('click', () => {
      oilOn = false;
      updateMicroscope();
    });

    /* Alerta com botão rápido */
    scopeAlertAction.addEventListener('click', () => {
      if (alertActionCallback) alertActionCallback();
    });

    /* Corante */
    stainBtn.addEventListener('click', () => {
      stainOn = !stainOn;
      updateMicroscope();
    });

    /* Centralizar no Modo Simples */
    simpleCenterBtn.addEventListener('click', () => {
      panX = 0;
      panY = 0;
      updateMicroscope();
    });

    /* Botão atalho para ver bactérias em 1.000x com óleo */
    openLabBacteriaBtn.addEventListener('click', () => {
      scopeMode = 'lab';
      currentSampleId = 'bacteria';
      labOcularMag = 10;
      labObjMag = 100;
      oilOn = true;
      slideCracked = false;
      macroPos = OBJ_SPECS[100].target;
      microPos = 50;
      panX = 0;
      panY = 0;
      updateMicroscope();
      labControlsGroup.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    /* Charriot por botões */
    document.querySelectorAll('.charriot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = btn.dataset.pan;
        const fovUm = 180000 / (getActiveOcular() * getActiveObj());
        const step = fovUm * 0.14;
        if (dir === 'up') panY -= step;
        else if (dir === 'down') panY += step;
        else if (dir === 'left') panX -= step;
        else if (dir === 'right') panX += step;
        else {
          panX = 0;
          panY = 0;
        }
        clampPan();
        updateMicroscope();
      });
    });

    /* Charriot por arraste direto na ocular (Pointer Events) */
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startPanX = 0;
    let startPanY = 0;

    ocular.addEventListener('pointerdown', (ev) => {
      dragging = true;
      startX = ev.clientX;
      startY = ev.clientY;
      startPanX = panX;
      startPanY = panY;
      try { ocular.setPointerCapture(ev.pointerId); } catch (e) {}
    });

    ocular.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const rect = ocular.getBoundingClientRect();
      const fovUm = 180000 / (getActiveOcular() * getActiveObj());
      const umPerPx = fovUm / Math.max(120, rect.width);
      panX = startPanX - (ev.clientX - startX) * umPerPx;
      panY = startPanY - (ev.clientY - startY) * umPerPx;
      clampPan();
      updateMicroscope();
    });

    function endDrag(ev) {
      if (!dragging) return;
      dragging = false;
      try { ocular.releasePointerCapture(ev.pointerId); } catch (e) {}
    }

    ocular.addEventListener('pointerup', endDrag);
    ocular.addEventListener('pointercancel', endDrag);

    updateMicroscope();
  }

  function selectLabObjective(nextObj) {
    if (nextObj === labObjMag) return;
    labObjMag = nextObj;
    const spec = OBJ_SPECS[nextObj];
    /* Simula troca parafocal imperfeita: move para próximo do plano focal sem quebrar a lâmina */
    const offset = nextObj === 4 ? -4 : nextObj === 10 ? 5 : nextObj === 40 ? -6 : -7;
    macroPos = Math.max(10, Math.min(spec.macroWarn - 2, spec.target + offset));
    microPos = 50;
    updateMicroscope();
  }

  function updateMicroscope() {
    const sample = DATA.samples.find((s) => s.id === currentSampleId);
    const activeOc = getActiveOcular();
    const activeObj = getActiveObj();
    const totalMag = activeOc * activeObj;
    const fovUm = 180000 / totalMag;
    const spec = OBJ_SPECS[activeObj];

    /* Alternância visual de modo */
    benchEl.classList.toggle('is-simple', scopeMode === 'simple');
    benchEl.classList.toggle('is-lab', scopeMode === 'lab');
    simpleZoomGroup.hidden = scopeMode !== 'simple';
    labControlsGroup.hidden = scopeMode !== 'lab';

    modeSwitch.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === scopeMode));
    });

    /* Reconstrói SVG apenas quando troca amostra ou corante (mantém animações e arrasto fluidos) */
    const renderKey = `${currentSampleId}:${stainOn}`;
    if (renderKey !== lastRenderedKey) {
      ocular.innerHTML = buildSampleSvg(currentSampleId, stainOn);
      lastRenderedKey = renderKey;
    }

    /* Atualiza escala real (viewBox em µm) */
    const svgEl = ocular.querySelector('svg');
    if (svgEl) {
      const vx = panX - fovUm / 2;
      const vy = panY - fovUm / 2;
      svgEl.setAttribute('viewBox', `${vx.toFixed(1)} ${vy.toFixed(1)} ${fovUm.toFixed(1)} ${fovUm.toFixed(1)}`);
    }

    /* Régua calibrada em µm */
    const barUm = pickScaleBarUm(fovUm);
    const barPct = Math.max(10, Math.min(82, (barUm / fovUm) * 100));
    /* scale-track tem largura 82% da ocular, então ajustamos proporcionalmente */
    scaleLine.style.width = `${Math.min(100, (barPct / 82) * 100).toFixed(2)}%`;
    scaleText.textContent = `${barUm.toLocaleString('pt-BR')} µm`;

    /* HUD superior e inferior */
    zoomFormulaEl.textContent = `${activeOc}× × ${activeObj}× = ${formatMag(totalMag)}`;
    fovReadout.textContent = `Campo: ${Math.round(fovUm).toLocaleString('pt-BR')} µm`;
    sampleSizeReadout.textContent = `Tamanho típico: ${sample.typicalSize}`;

    /* Estado de chips */
    sampleChips.querySelectorAll('.chip').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.sample === currentSampleId));
    });
    simpleZoomChips.querySelectorAll('.chip').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.simpleObj) === objMag));
    });
    ocularChips.querySelectorAll('.chip').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.ocular) === labOcularMag));
    });
    objectiveChips.querySelectorAll('.chip').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.obj) === labObjMag));
    });

    stainBtn.setAttribute('aria-pressed', String(stainOn));
    stainBtn.textContent = stainOn
      ? 'Corante: ligado (estruturas em destaque)'
      : 'Corante: desligado (amostra natural)';

    simpleCenterBtn.hidden = scopeMode !== 'simple' || (Math.abs(panX) < 5 && Math.abs(panY) < 5);

    /* Física óptica e alertas */
    let blurPx = 0;
    let brightness = 1;
    let contrast = 1;
    let saturate = stainOn ? 1 : 0.72;

    if (scopeMode === 'simple') {
      ocularCrack.setAttribute('hidden', '');
      showAlert(null);
      if (svgEl) {
        svgEl.style.transform = 'scale(1)';
        svgEl.style.filter = `contrast(${stainOn ? 1.04 : 0.94}) saturate(${saturate})`;
      }
    } else {
      /* Sincroniza sliders */
      macroSlider.value = String(macroPos);
      microSlider.value = String(microPos);
      macroVal.textContent = String(macroPos);
      microVal.textContent = String(microPos);
      lightSlider.value = String(lightLevel);
      irisSlider.value = String(irisLevel);
      lightVal.textContent = `${lightLevel}%`;
      irisVal.textContent = `${irisLevel}%`;

      lensFormulaBox.textContent = `Ocular ${labOcularMag}× × Objetiva ${labObjMag}× = ${formatMag(totalMag)} | Distância de trabalho: ${spec.wd}`;

      oilToggle.setAttribute('aria-pressed', String(oilOn));
      oilToggle.textContent = oilOn ? 'Óleo aplicado na lâmina' : 'Pingar óleo de imersão';
      cleanSlideBtn.disabled = !oilOn;

      /* Cálculo do foco real */
      const effectiveFocus = macroPos + (microPos - 50) * 0.28;
      const focusError = Math.abs(effectiveFocus - spec.target);
      if (focusError > spec.tol) {
        blurPx += Math.min(11, (focusError - spec.tol) * 0.62);
      }

      /* Efeito de óleo de imersão */
      const missingOil = labObjMag === 100 && !oilOn;
      const dryLensDirty = labObjMag === 40 && oilOn;
      if (missingOil) {
        blurPx += 4.2;
        contrast *= 0.8;
      } else if (dryLensDirty) {
        blurPx += 3.0;
        contrast *= 0.85;
      }

      /* Efeito de lâmpada e diafragma (íris) */
      brightness = 0.42 + (lightLevel / 100) * 0.92;
      /* Fechar a íris aumenta contraste, especialmente em amostras sem corante */
      const irisFactor = (100 - irisLevel) / 85; // 0 (aberta) .. 1 (fechada)
      if (!stainOn) {
        contrast *= 0.86 + irisFactor * 0.48;
      } else {
        contrast *= 0.92 + irisFactor * 0.26;
      }
      if (irisLevel > 84 && lightLevel > 78) {
        brightness += 0.22;
        contrast *= 0.84;
      }

      /* Status de foco */
      if (slideCracked) {
        focusStatus.textContent = 'Lamínula trincada';
        focusStatus.className = 'status-pill is-bad';
      } else if (macroPos >= spec.macroWarn) {
        focusStatus.textContent = 'Risco de colisão';
        focusStatus.className = 'status-pill is-warn';
      } else if (focusError <= spec.tol) {
        focusStatus.textContent = 'Em foco';
        focusStatus.className = 'status-pill';
      } else {
        focusStatus.textContent = effectiveFocus < spec.target ? 'Fora de foco (suba platina)' : 'Fora de foco (desça platina)';
        focusStatus.className = 'status-pill is-warn';
      }

      /* Alertas de segurança e procedimento */
      ocularCrack.toggleAttribute('hidden', !slideCracked);
      if (slideCracked) {
        showAlert(
          'A objetiva pressionou e trincou a lamínula porque o macrométrico subiu demais neste aumento. Use apenas o micrométrico em 40× e 100×.',
          true,
          'Trocar lâmina',
          () => {
            slideCracked = false;
            macroPos = Math.min(macroPos, spec.target - 6);
            microPos = 50;
            updateMicroscope();
          }
        );
      } else if (macroPos >= spec.macroWarn) {
        showAlert(
          `Atenção: a objetiva ${labObjMag}× está muito próxima da lamínula (${spec.wd}). Pare de subir o macrométrico e faça o ajuste fino no micrométrico.`,
          false,
          null,
          null
        );
      } else if (missingOil) {
        showAlert(
          'A objetiva de 100× requer óleo de imersão entre a lâmina e a lente para evitar perda de luz e ganhar nitidez.',
          false,
          'Pingar óleo de imersão',
          () => {
            oilOn = true;
            updateMicroscope();
          }
        );
      } else if (dryLensDirty) {
        showAlert(
          'Há óleo de imersão na lâmina sob a objetiva seca de 40×. Em laboratório isso suja a lente e embaça a imagem.',
          false,
          'Limpar lâmina',
          () => {
            oilOn = false;
            updateMicroscope();
          }
        );
      } else {
        showAlert(null);
      }

      if (svgEl) {
        const focusDelta = effectiveFocus - spec.target;
        const focusScale = 1 + Math.max(-0.1, Math.min(0.12, focusDelta * 0.0032));
        svgEl.style.transform = `scale(${focusScale.toFixed(4)})`;
        svgEl.style.filter = `blur(${blurPx.toFixed(2)}px) brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${saturate})`;
      }

      /* Atualiza diagrama SVG físico */
      diagOcularLabel.textContent = `${labOcularMag}× ocular`;
      diagObjLabel.textContent = `${labObjMag}× objetiva`;
      diagWdReadout.textContent = `Distância de trabalho: ${spec.wd}`;
      diagOilReadout.textContent = oilOn ? 'Óleo aplicado' : 'Sem óleo';

      document.querySelectorAll('.diag-obj').forEach((el) => {
        el.classList.toggle('is-active', Number(el.dataset.obj) === labObjMag);
      });

      /* Platina sobe à medida que macroPos aumenta (40 = baixo, 96 = muito perto da lente) */
      const stageShiftY = Math.round(28 - ((macroPos - 10) / 86) * 44);
      diagStageGroup.setAttribute('transform', `translate(0, ${stageShiftY})`);
      diagOilDrop.setAttribute('opacity', oilOn ? '0.9' : '0');

      const beamOpacity = Math.max(0.08, Math.min(0.68, (lightLevel / 100) * (0.28 + (irisLevel / 100) * 0.42)));
      diagLightBeam.setAttribute('opacity', beamOpacity.toFixed(2));
      const irisGap = Math.round(1 + (irisLevel / 100) * 7);
      diagIrisLeft.setAttribute('x2', String(138 - irisGap));
      diagIrisRight.setAttribute('x1', String(138 + irisGap));
    }

    /* Leitura científica da amostra */
    readoutTitle.textContent = `${sample.label} (${sample.type})`;
    readoutCaption.textContent = sample.captionByObj[activeObj];
    readoutStain.textContent = sample.stainHint;
    readoutOptical.textContent = sample.opticalNote;
    openLabBacteriaBtn.hidden = !(scopeMode === 'simple' && currentSampleId === 'bacteria');
  }

  /* ---------- 3. Close-up SVG por organela ---------- */
  function getOrganelleCloseupSvg(id) {
    const map = {
      membrana: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <g stroke="var(--c-membrane)" stroke-width="1.6" fill="var(--cell-bact-mem-bg)">
          <circle cx="20" cy="30" r="6"/><circle cx="36" cy="30" r="6"/><circle cx="52" cy="30" r="6"/>
          <circle cx="88" cy="30" r="6"/><circle cx="104" cy="30" r="6"/><circle cx="120" cy="30" r="6"/>
          <circle cx="20" cy="70" r="6"/><circle cx="36" cy="70" r="6"/><circle cx="52" cy="70" r="6"/>
          <circle cx="88" cy="70" r="6"/><circle cx="104" cy="70" r="6"/><circle cx="120" cy="70" r="6"/>
        </g>
        <g stroke="var(--c-membrane)" stroke-width="1.4" opacity="0.7">
          <line x1="18" y1="36" x2="18" y2="48"/><line x1="22" y1="36" x2="22" y2="48"/>
          <line x1="34" y1="36" x2="34" y2="48"/><line x1="38" y1="36" x2="38" y2="48"/>
          <line x1="50" y1="36" x2="50" y2="48"/><line x1="54" y1="36" x2="54" y2="48"/>
          <line x1="86" y1="36" x2="86" y2="48"/><line x1="90" y1="36" x2="90" y2="48"/>
          <line x1="102" y1="36" x2="102" y2="48"/><line x1="106" y1="36" x2="106" y2="48"/>
          <line x1="118" y1="36" x2="118" y2="48"/><line x1="122" y1="36" x2="122" y2="48"/>
          <line x1="18" y1="52" x2="18" y2="64"/><line x1="22" y1="52" x2="22" y2="64"/>
          <line x1="34" y1="52" x2="34" y2="64"/><line x1="38" y1="52" x2="38" y2="64"/>
          <line x1="50" y1="52" x2="50" y2="64"/><line x1="54" y1="52" x2="54" y2="64"/>
          <line x1="86" y1="52" x2="86" y2="64"/><line x1="90" y1="52" x2="90" y2="64"/>
          <line x1="102" y1="52" x2="102" y2="64"/><line x1="106" y1="52" x2="106" y2="64"/>
          <line x1="118" y1="52" x2="118" y2="64"/><line x1="122" y1="52" x2="122" y2="64"/>
        </g>
        <rect x="61" y="20" width="18" height="60" rx="8" fill="var(--accent)" opacity="0.88"/>
      </svg>`,
      citoplasma: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <rect x="14" y="14" width="112" height="72" rx="14" fill="var(--cell-animal-cyto-bg)" stroke="var(--c-cyto)" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="M26 34 C54 22, 82 56, 114 38" fill="none" stroke="var(--c-cyto)" stroke-width="1.5" opacity="0.6"/>
        <path d="M24 68 C58 52, 86 78, 116 62" fill="none" stroke="var(--c-cyto)" stroke-width="1.5" opacity="0.6"/>
        <circle cx="48" cy="44" r="4" fill="var(--c-membrane)" opacity="0.7"/>
        <circle cx="88" cy="34" r="3.5" fill="var(--c-synthesis)" opacity="0.7"/>
        <circle cx="72" cy="64" r="4.5" fill="var(--c-energy)" opacity="0.7"/>
      </svg>`,
      ribossomos: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <path d="M18 54 C46 48, 92 60, 122 52" fill="none" stroke="var(--c-nucleus)" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="70" cy="40" rx="22" ry="15" fill="var(--cell-reticulo-bg)" stroke="var(--c-synthesis)" stroke-width="2.2"/>
        <ellipse cx="70" cy="62" rx="16" ry="10" fill="var(--cell-reticulo-bg)" stroke="var(--c-synthesis)" stroke-width="2.2"/>
        <path d="M74 26 C86 16, 98 20, 108 14" fill="none" stroke="var(--c-energy)" stroke-width="3" stroke-dasharray="4 3" stroke-linecap="round"/>
      </svg>`,
      dna_solto: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <path d="M24 52 C32 22, 54 78, 68 46 C80 18, 98 78, 110 42 C116 26, 92 22, 74 52 C56 80, 36 74, 24 52 Z" fill="none" stroke="var(--c-nucleus)" stroke-width="3" stroke-linecap="round"/>
        <circle cx="110" cy="76" r="12" fill="none" stroke="var(--c-energy)" stroke-width="2.5"/>
      </svg>`,
      parede_bact: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <rect x="20" y="24" width="84" height="52" rx="26" fill="var(--cell-capsule-bg)" stroke="var(--c-wall)" stroke-width="1.5" stroke-dasharray="3 3"/>
        <rect x="26" y="30" width="72" height="40" rx="20" fill="var(--cell-bact-wall-bg)" stroke="var(--c-wall)" stroke-width="3.5"/>
        <rect x="33" y="37" width="58" height="26" rx="13" fill="var(--cell-bact-cyto-bg)" stroke="var(--c-membrane)" stroke-width="2"/>
        <path d="M98 50 C112 36, 120 64, 134 46" fill="none" stroke="var(--c-wall)" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`,
      nucleo: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <circle cx="70" cy="50" r="36" fill="var(--cell-nuc-bg)" stroke="var(--c-nucleus)" stroke-width="3.2" stroke-dasharray="12 4"/>
        <circle cx="70" cy="50" r="30" fill="none" stroke="var(--c-nucleus)" stroke-width="1.4" opacity="0.65"/>
        <path d="M48 44 C56 30, 74 34, 86 42 M50 60 C64 68, 82 64, 92 54" fill="none" stroke="var(--c-nucleus)" stroke-width="1.8" opacity="0.7" stroke-linecap="round"/>
        <circle cx="64" cy="48" r="10" fill="var(--c-nucleus)"/>
      </svg>`,
      mitocondria: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <ellipse cx="70" cy="50" rx="52" ry="28" fill="var(--cell-mito-bg)" stroke="var(--c-energy)" stroke-width="3"/>
        <path d="M28 50 C34 34, 44 34, 44 50 C44 64, 54 64, 54 44 C54 32, 66 32, 66 56 C66 66, 78 66, 78 44 C78 32, 90 32, 90 56 C90 66, 102 66, 108 50" fill="none" stroke="var(--c-energy)" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`,
      reticulo: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <path d="M22 24 C48 20, 48 36, 28 40 C56 40, 56 58, 28 62 C52 64, 54 78, 30 82" fill="none" stroke="var(--c-synthesis)" stroke-width="4.5" stroke-linecap="round"/>
        <g fill="var(--c-nucleus)">
          <circle cx="34" cy="21" r="2.2"/><circle cx="46" cy="31" r="2.2"/><circle cx="38" cy="44" r="2.2"/><circle cx="48" cy="56" r="2.2"/><circle cx="40" cy="70" r="2.2"/>
        </g>
        <path d="M78 28 C94 26, 98 44, 84 52 C102 52, 114 68, 94 76 M96 36 L118 32 M98 58 L120 56" fill="none" stroke="var(--c-membrane)" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`,
      golgi: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <path d="M28 32 C56 22, 84 22, 108 34" fill="none" stroke="var(--c-synthesis)" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M24 48 C56 38, 86 38, 114 50" fill="none" stroke="var(--c-synthesis)" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M30 64 C58 54, 84 56, 106 66" fill="none" stroke="var(--c-synthesis)" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M40 78 C62 72, 80 72, 96 78" fill="none" stroke="var(--c-synthesis)" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="118" cy="30" r="5" fill="var(--cell-reticulo-bg)" stroke="var(--c-synthesis)" stroke-width="2"/>
        <circle cx="122" cy="54" r="4.5" fill="var(--cell-reticulo-bg)" stroke="var(--c-synthesis)" stroke-width="2"/>
        <circle cx="18" cy="58" r="4" fill="var(--cell-reticulo-bg)" stroke="var(--c-synthesis)" stroke-width="2"/>
      </svg>`,
      lisossomo: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <circle cx="70" cy="50" r="30" fill="var(--cell-liso-bg)" stroke="var(--c-energy)" stroke-width="3"/>
        <circle cx="60" cy="42" r="4.5" fill="var(--c-energy)"/>
        <circle cx="78" cy="40" r="3.5" fill="var(--c-energy)"/>
        <circle cx="66" cy="58" r="4" fill="var(--c-energy)"/>
        <circle cx="80" cy="56" r="5" fill="var(--c-energy)" opacity="0.8"/>
      </svg>`,
      centriolo: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <g stroke="var(--c-nucleus)" stroke-width="2" fill="var(--cell-nuc-bg)">
          <rect x="34" y="42" width="44" height="18" rx="4"/>
          <rect x="78" y="24" width="18" height="44" rx="4"/>
        </g>
        <g stroke="var(--c-nucleus)" stroke-width="1.2" opacity="0.65">
          <line x1="38" y1="48" x2="74" y2="48"/><line x1="38" y1="54" x2="74" y2="54"/>
          <line x1="84" y1="28" x2="84" y2="64"/><line x1="90" y1="28" x2="90" y2="64"/>
        </g>
      </svg>`,
      parede_veg: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <polygon points="36,14 104,14 126,50 104,86 36,86 14,50" fill="var(--cell-plant-wall-bg)" stroke="var(--c-plant)" stroke-width="5"/>
        <polygon points="42,22 98,22 116,50 98,78 42,78 24,50" fill="var(--cell-plant-cyto-bg)" stroke="var(--c-membrane)" stroke-width="2"/>
        <line x1="70" y1="10" x2="70" y2="24" stroke="var(--c-wall)" stroke-width="3"/>
        <line x1="70" y1="76" x2="70" y2="90" stroke="var(--c-wall)" stroke-width="3"/>
      </svg>`,
      cloroplasto: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <ellipse cx="70" cy="50" rx="52" ry="28" fill="var(--cell-chloro-bg)" stroke="var(--c-plant)" stroke-width="3"/>
        <ellipse cx="70" cy="50" rx="46" ry="22" fill="none" stroke="var(--c-plant)" stroke-width="1.2" opacity="0.6"/>
        <g fill="var(--cell-chloro-grana)">
          <rect x="38" y="38" width="14" height="4" rx="2"/><rect x="38" y="44" width="14" height="4" rx="2"/><rect x="38" y="50" width="14" height="4" rx="2"/><rect x="38" y="56" width="14" height="4" rx="2"/>
          <rect x="63" y="36" width="14" height="4" rx="2"/><rect x="63" y="42" width="14" height="4" rx="2"/><rect x="63" y="48" width="14" height="4" rx="2"/><rect x="63" y="54" width="14" height="4" rx="2"/>
          <rect x="88" y="40" width="14" height="4" rx="2"/><rect x="88" y="46" width="14" height="4" rx="2"/><rect x="88" y="52" width="14" height="4" rx="2"/>
        </g>
        <line x1="52" y1="46" x2="63" y2="46" stroke="var(--cell-chloro-grana)" stroke-width="2"/>
        <line x1="77" y1="48" x2="88" y2="48" stroke="var(--cell-chloro-grana)" stroke-width="2"/>
      </svg>`,
      vacuolo: `<svg viewBox="0 0 140 100" aria-hidden="true">
        <path d="M28 30 C44 16, 98 16, 114 34 C126 48, 120 76, 96 82 C68 88, 32 82, 24 62 C18 48, 20 38, 28 30 Z" fill="var(--cell-vac-bg)" stroke="var(--c-membrane)" stroke-width="3"/>
        <path d="M40 36 C54 28, 74 28, 86 34" fill="none" stroke="var(--logo-bg)" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      </svg>`,
    };
    return map[id] || map.nucleo;
  }

  /* ---------- 4. Ficha Viva Comparativa ---------- */
  const filterBar = document.getElementById('cell-filters');
  const cellSwitcher = document.getElementById('cell-switcher');
  const cellsLayout = document.getElementById('cells-layout');
  const clearSpotlightBtn = document.getElementById('clear-spotlight-btn');
  const motionToggle = document.getElementById('motion-toggle');
  const cellCards = document.querySelectorAll('.cell-card');
  const orgPills = document.getElementById('organelle-pills');
  const fichaPanel = document.getElementById('ficha-panel');
  const cellSvgs = document.querySelectorAll('.cell-svg');

  const filters = [
    { id: 'all', label: 'Todas as estruturas' },
    { id: 'comuns', label: 'Comuns às 3' },
    { id: 'eucariontes', label: 'Só eucariontes' },
    { id: 'vegetal', label: 'Exclusivas da vegetal' },
    { id: 'procarionte', label: 'Destaque procarionte' },
  ];

  let activeFilter = 'all';
  let activeOrgId = 'nucleo';
  let spotlightActive = false;
  let activeMobileCell = 'animal';
  let motionPaused = false;

  if (clearSpotlightBtn) {
    clearSpotlightBtn.addEventListener('click', () => {
      spotlightActive = false;
      updateFicha();
    });
  }

  function selectOrganelle(orgId, { toggleSpotlight = false } = {}) {
    if (toggleSpotlight && spotlightActive && activeOrgId === orgId) {
      spotlightActive = false;
    } else {
      activeOrgId = orgId;
      spotlightActive = true;
    }
    updateFicha();
  }

  if (motionToggle && cellsLayout) {
    motionToggle.addEventListener('click', () => {
      motionPaused = !motionPaused;
      cellsLayout.classList.toggle('is-motion-paused', motionPaused);
      motionToggle.setAttribute('aria-pressed', String(motionPaused));
      motionToggle.textContent = motionPaused ? 'Retomar animações' : 'Pausar animações';
    });
  }

  function matchesFilter(org, filterId) {
    if (filterId === 'all') return true;
    return org.group === filterId;
  }

  function updateMobileCell() {
    if (cellSwitcher) {
      cellSwitcher.querySelectorAll('.chip').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.cell === activeMobileCell));
      });
    }
    cellCards.forEach((card) => {
      card.classList.toggle('is-visible-mobile', card.dataset.cell === activeMobileCell);
    });
  }

  function initFicha() {
    filterBar.innerHTML = filters
      .map(
        (f) =>
          `<button type="button" class="chip" aria-pressed="${f.id === activeFilter}" data-filter="${f.id}">${f.label}</button>`
      )
      .join('');

    orgPills.innerHTML = DATA.organelles
      .map(
        (org) =>
          `<button type="button" class="org-pill" aria-pressed="${org.id === activeOrgId}" data-org="${org.id}">${org.name}</button>`
      )
      .join('');

    filterBar.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        spotlightActive = false;
        const selected = DATA.organelles.find((o) => o.id === activeOrgId);
        const firstMatch = DATA.organelles.find((o) => matchesFilter(o, activeFilter));
        if (firstMatch && (!selected || !matchesFilter(selected, activeFilter))) {
          activeOrgId = firstMatch.id;
        }
        updateFicha();
      });
    });

    orgPills.querySelectorAll('.org-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectOrganelle(btn.dataset.org, { toggleSpotlight: true });
      });
    });

    if (cellSwitcher) {
      cellSwitcher.querySelectorAll('.chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeMobileCell = btn.dataset.cell;
          updateMobileCell();
        });
      });
    }

    cellSvgs.forEach((svg) => {
      svg.addEventListener('click', (e) => {
        if (spotlightActive && !e.target.closest('[data-org]')) {
          spotlightActive = false;
          updateFicha();
        }
      });

      svg.querySelectorAll('[data-org]').forEach((part) => {
        part.setAttribute('tabindex', '0');
        part.setAttribute('role', 'button');
        const org = DATA.organelles.find((o) => o.id === part.getAttribute('data-org'));
        if (org) part.setAttribute('aria-label', `Ver ficha de ${org.name}`);
        part.addEventListener('click', (e) => {
          e.stopPropagation();
          selectOrganelle(part.getAttribute('data-org'), { toggleSpotlight: true });
        });
        part.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectOrganelle(part.getAttribute('data-org'), { toggleSpotlight: true });
          }
        });
      });
    });

    updateMobileCell();
    updateFicha();
  }

  function updateFicha() {
    filterBar.querySelectorAll('.chip').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === activeFilter));
    });

    if (clearSpotlightBtn) {
      clearSpotlightBtn.hidden = !spotlightActive;
    }

    orgPills.querySelectorAll('.org-pill').forEach((btn) => {
      const org = DATA.organelles.find((o) => o.id === btn.dataset.org);
      const dimmed = !matchesFilter(org, activeFilter);
      btn.classList.toggle('is-dimmed', dimmed);
      btn.setAttribute('aria-pressed', String(btn.dataset.org === activeOrgId));
    });

    cellSvgs.forEach((svg) => {
      svg.classList.toggle('has-spotlight', spotlightActive);
      svg.querySelectorAll('[data-org]').forEach((part) => {
        const orgId = part.getAttribute('data-org');
        const org = DATA.organelles.find((o) => o.id === orgId);
        if (!org) return;
        part.classList.toggle('is-dimmed', !matchesFilter(org, activeFilter));
        part.classList.toggle('is-active', spotlightActive && orgId === activeOrgId);
      });
    });

    const selected = DATA.organelles.find((o) => o.id === activeOrgId) || DATA.organelles[0];
    const presenceLabels = {
      procarionte: 'Bactéria (procarionte)',
      animal: 'Animal (eucarionte)',
      vegetal: 'Vegetal (eucarionte)',
    };
    const where = selected.presentIn.map((p) => presenceLabels[p]).join(', ');

    fichaPanel.innerHTML = `
      <div class="ficha-layout">
        <div class="ficha-closeup">
          ${getOrganelleCloseupSvg(selected.id)}
          <span>Esquema ampliado</span>
        </div>
        <div>
          <div class="ficha-top">
            <h3>${selected.name}</h3>
            <span class="ficha-presence">${where}</span>
          </div>
          <div class="ficha-grid">
            <div class="ficha-item">
              <strong>Estrutura e anatomia</strong>
              <p>${selected.anatomy}</p>
            </div>
            <div class="ficha-item">
              <strong>Função principal</strong>
              <p>${selected.role}</p>
            </div>
            <div class="ficha-item">
              <strong>Analogia didática</strong>
              <p>${selected.analogy}</p>
            </div>
            <div class="ficha-item">
              <strong>Observação científica</strong>
              <p>${selected.note}</p>
            </div>
          </div>
          <p class="analogy-note">As analogias acima ajudam a visualizar a função, mas simplificam processos químicos e biológicos reais.</p>
        </div>
      </div>
    `;
  }

  /* ---------- 5. Quiz de Revisão ---------- */
  const quizList = document.getElementById('quiz-list');
  const quizScoreBar = document.getElementById('quiz-score-bar');
  const quizScore = document.getElementById('quiz-score');
  const quizReset = document.getElementById('quiz-reset');
  const quizAnswers = {};

  function updateQuizScore() {
    let answeredCount = 0;
    let rightCount = 0;
    DATA.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] !== undefined) {
        answeredCount++;
        if (quizAnswers[idx] === q.correct) rightCount++;
      }
    });
    const isComplete = answeredCount === DATA.quiz.length;
    if (quizScoreBar) {
      quizScoreBar.classList.toggle('is-complete', isComplete);
    }
    if (isComplete) {
      quizScore.textContent = `Quiz concluído: ${rightCount} de ${DATA.quiz.length} acertos. Você finalizou a aula de Citologia.`;
    } else {
      quizScore.textContent = `Progresso: ${answeredCount} / ${DATA.quiz.length} respondidas · ${rightCount} acerto(s)`;
    }
  }

  function initQuiz() {
    quizList.innerHTML = DATA.quiz
      .map((q, qIdx) => {
        const opts = q.options
          .map((opt, oIdx) => {
            const letter = String.fromCharCode(97 + oIdx);
            return `<button type="button" class="quiz-opt" data-q="${qIdx}" data-o="${oIdx}">${letter}) ${opt}</button>`;
          })
          .join('');

        return `
        <article class="quiz-card" data-qcard="${qIdx}">
          <p class="quiz-source">Questão ${qIdx + 1}, ${q.source}</p>
          <p class="quiz-q">${q.question}</p>
          <div class="quiz-options">${opts}</div>
          <p class="quiz-feedback" hidden></p>
        </article>`;
      })
      .join('');

    quizList.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.q);
        const oIdx = Number(btn.dataset.o);
        const q = DATA.quiz[qIdx];
        quizAnswers[qIdx] = oIdx;

        const card = quizList.querySelector(`[data-qcard="${qIdx}"]`);
        card.querySelectorAll('.quiz-opt').forEach((b) => {
          const idx = Number(b.dataset.o);
          b.disabled = true;
          if (idx === q.correct) b.classList.add('is-right');
          else if (idx === oIdx) b.classList.add('is-wrong');
        });

        const fb = card.querySelector('.quiz-feedback');
        if (fb) {
          fb.hidden = false;
          fb.innerHTML = `<strong>${oIdx === q.correct ? 'Resposta correta.' : 'Revise este ponto.'}</strong> ${q.feedback}`;
        }
        updateQuizScore();
      });
    });

    updateQuizScore();
  }

  quizReset.addEventListener('click', () => {
    Object.keys(quizAnswers).forEach((k) => delete quizAnswers[k]);
    if (quizScoreBar) quizScoreBar.classList.remove('is-complete');
    initQuiz();
  });

  /* Inicialização */
  initTimeline();
  initMicroscope();
  initFicha();
  initQuiz();
})();
