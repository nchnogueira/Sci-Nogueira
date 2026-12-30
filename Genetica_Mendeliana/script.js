/**
 * Sci-Nogueira: Genética Mendeliana, Divisão Celular e Biotecnologia
 * script.js - Lógica dos Simuladores, KaTeX, Configurações Tailwind e Módulos Interativos
 * Autor: Professor de Ciências & Doutor em Biologia (Sci-Nogueira)
 */

// ==========================================================================
// 1. CONFIGURAÇÃO DO TAILWIND CSS
// ==========================================================================
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      colors: {
        bio: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        pea: {
          light: '#bef264',
          green: '#65a30d',
          yellow: '#facc15',
          wrinkled: '#ca8a04',
          pod: '#15803d'
        },
        flower: {
          purple: '#9333ea',
          lightPurple: '#d8b4fe',
          white: '#f8fafc',
          borderWhite: '#cbd5e1'
        },
        dna: {
          blue: '#3b82f6',
          cyan: '#06b6d4',
          red: '#f43f5e',
          orange: '#f97316'
        },
        fossil: {
          50: '#fdfbf7',
          100: '#f7f2e9',
          200: '#ece1cb',
          300: '#dec9a4',
          400: '#ccad7b',
          500: '#be955c',
          600: '#a87c48',
          700: '#875f3a',
          800: '#6f4d33',
          900: '#5c402d',
        }
      }
    }
  }
};

// ==========================================================================
// 2. RENDERIZAÇÃO DE EQUAÇÕES E NOTAÇÕES CIENTÍFICAS (KaTeX)
// ==========================================================================
function renderEquations(el = document.body) {
  if (typeof renderMathInElement === 'function' && el) {
    try {
      renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false,
        errorColor: '#ef4444',
        strict: false
      });
    } catch (e) {
      console.warn('Aviso KaTeX:', e);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  renderEquations();
  setTimeout(renderEquations, 500);
  setTimeout(renderEquations, 1500);
});

// ==========================================================================
// 3. SIMULADOR INTERATIVO 1: CRUZAMENTOS DE MENDEL (ERVAS DE PISUM SATIVUM)
// ==========================================================================
function mendelSimulator() {
  return {
    mode: 'mono', // 'mono' (1 par de alelos) ou 'di' (2 pares de alelos)
    traitMono: 'color', // 'color' (V/v: Amarelo vs Verde) ou 'shape' (R/r: Lisa vs Rugosa)
    
    // Genótipos dos Genitores Monohibridismo
    p1Mono: 'Aa',
    p2Mono: 'Aa',
    
    // Genótipos dos Genitores Dihibridismo (A/a: Cor, B/b: Forma)
    p1Di: 'AaBb',
    p2Di: 'AaBb',
    
    // População Simulada (Lei dos Grandes Números)
    batchSize: 100,
    simulatedTotal: 0,
    popCounts: {},
    isSimulating: false,

    init() {
      this.resetSimulation();
      this.$watch('mode', () => { this.resetSimulation(); this.refreshMath(); });
      this.$watch('traitMono', () => { this.resetSimulation(); this.refreshMath(); });
      this.$watch('p1Mono', () => { this.resetSimulation(); this.refreshMath(); });
      this.$watch('p2Mono', () => { this.resetSimulation(); this.refreshMath(); });
      this.$watch('p1Di', () => { this.resetSimulation(); this.refreshMath(); });
      this.$watch('p2Di', () => { this.resetSimulation(); this.refreshMath(); });
    },

    refreshMath() {
      this.$nextTick(() => {
        renderEquations(document.getElementById('mendel-lab'));
      });
    },

    // Retorna os gametas possíveis de um genótipo monohíbrido
    getGametesMono(genotype) {
      return [genotype[0], genotype[1]];
    },

    // Retorna os gametas possíveis de um genótipo dihíbrido (combinação independente)
    getGametesDi(genotype) {
      const gA = [genotype[0], genotype[1]];
      const gB = [genotype[2], genotype[3]];
      return [
        gA[0] + gB[0],
        gA[0] + gB[1],
        gA[1] + gB[0],
        gA[1] + gB[1]
      ];
    },

    // Combina alelos ordenando maiúsculas antes de minúsculas
    combineAlleles(a1, a2) {
      return (a1 <= a2 ? a1 + a2 : a2 + a1);
    },

    combineDiAlleles(gamete1, gamete2) {
      const pairA = this.combineAlleles(gamete1[0], gamete2[0]);
      const pairB = this.combineAlleles(gamete1[1], gamete2[1]);
      return pairA + pairB;
    },

    // Matriz de Punnett Monohibridismo
    get punnettMonoGrid() {
      const g1 = this.getGametesMono(this.p1Mono);
      const g2 = this.getGametesMono(this.p2Mono);
      const rows = [];
      for (let i = 0; i < 2; i++) {
        const row = { gamete1: g1[i], cells: [] };
        for (let j = 0; j < 2; j++) {
          const combined = this.combineAlleles(g1[i], g2[j]);
          row.cells.push({
            gamete2: g2[j],
            genotype: combined,
            phenotype: this.getPhenotypeMono(combined)
          });
        }
        rows.push(row);
      }
      return { g1, g2, rows };
    },

    // Fenótipo Monohibridismo
    getPhenotypeMono(genotype) {
      const hasDominant = genotype.includes('A');
      if (this.traitMono === 'color') {
        return {
          name: hasDominant ? 'Amarela (Dominante)' : 'Verde (Recessiva)',
          colorClass: hasDominant ? 'bg-amber-300 border-amber-500 text-amber-950' : 'bg-lime-400 border-lime-600 text-lime-950',
          seedSvg: hasDominant ? 'yellow-round' : 'green-round'
        };
      } else {
        return {
          name: hasDominant ? 'Lisa (Dominante)' : 'Rugosa (Recessiva)',
          colorClass: hasDominant ? 'bg-amber-200 border-amber-400 text-amber-950' : 'bg-amber-400 border-amber-700 text-amber-950',
          seedSvg: hasDominant ? 'yellow-round' : 'yellow-wrinkled'
        };
      }
    },

    // Matriz de Punnett Dihibridismo (4x4 = 16 combinações)
    get punnettDiGrid() {
      const g1 = this.getGametesDi(this.p1Di);
      const g2 = this.getGametesDi(this.p2Di);
      const rows = [];
      for (let i = 0; i < 4; i++) {
        const row = { gamete1: g1[i], cells: [] };
        for (let j = 0; j < 4; j++) {
          const combined = this.combineDiAlleles(g1[i], g2[j]);
          row.cells.push({
            gamete2: g2[j],
            genotype: combined,
            phenotype: this.getPhenotypeDi(combined)
          });
        }
        rows.push(row);
      }
      return { g1, g2, rows };
    },

    // Fenótipo Dihibridismo (A=Amarela, a=Verde; B=Lisa, b=Rugosa)
    getPhenotypeDi(genotype) {
      const isYellow = genotype[0] === 'A' || genotype[1] === 'A';
      const isRound = genotype[2] === 'B' || genotype[3] === 'B';
      
      let label = '';
      let seedSvg = '';
      let badgeClass = '';

      if (isYellow && isRound) {
        label = 'Amarela e Lisa';
        seedSvg = 'yellow-round';
        badgeClass = 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200';
      } else if (isYellow && !isRound) {
        label = 'Amarela e Rugosa';
        seedSvg = 'yellow-wrinkled';
        badgeClass = 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-950/60 dark:text-yellow-200';
      } else if (!isYellow && isRound) {
        label = 'Verde e Lisa';
        seedSvg = 'green-round';
        badgeClass = 'bg-lime-100 text-lime-800 border-lime-300 dark:bg-lime-950/60 dark:text-lime-200';
      } else {
        label = 'Verde e Rugosa';
        seedSvg = 'green-wrinkled';
        badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200';
      }

      return { label, seedSvg, badgeClass, isYellow, isRound };
    },

    // Proporções teóricas esperadas
    get theoreticalProportions() {
      if (this.mode === 'mono') {
        const grid = this.punnettMonoGrid;
        const counts = {};
        grid.rows.forEach(r => {
          r.cells.forEach(c => {
            const key = c.phenotype.name;
            counts[key] = (counts[key] || 0) + 1;
          });
        });
        return Object.keys(counts).map(key => ({
          name: key,
          count: counts[key],
          total: 4,
          percent: ((counts[key] / 4) * 100).toFixed(1)
        }));
      } else {
        const grid = this.punnettDiGrid;
        const counts = {};
        grid.rows.forEach(r => {
          r.cells.forEach(c => {
            const key = c.phenotype.label;
            counts[key] = (counts[key] || 0) + 1;
          });
        });
        return Object.keys(counts).map(key => ({
          name: key,
          count: counts[key],
          total: 16,
          percent: ((counts[key] / 16) * 100).toFixed(1)
        }));
      }
    },

    // Gera sementes de acordo com a probabilidade real de Mendel
    generateSeeds(quantity) {
      this.isSimulating = true;
      const count = parseInt(quantity);
      
      if (this.mode === 'mono') {
        const grid = this.punnettMonoGrid;
        const allOutcomes = [];
        grid.rows.forEach(r => r.cells.forEach(c => allOutcomes.push(c.phenotype.name)));
        
        for (let i = 0; i < count; i++) {
          const chosen = allOutcomes[Math.floor(Math.random() * allOutcomes.length)];
          this.popCounts[chosen] = (this.popCounts[chosen] || 0) + 1;
        }
      } else {
        const grid = this.punnettDiGrid;
        const allOutcomes = [];
        grid.rows.forEach(r => r.cells.forEach(c => allOutcomes.push(c.phenotype.label)));

        for (let i = 0; i < count; i++) {
          const chosen = allOutcomes[Math.floor(Math.random() * allOutcomes.length)];
          this.popCounts[chosen] = (this.popCounts[chosen] || 0) + 1;
        }
      }

      this.simulatedTotal += count;
      setTimeout(() => { this.isSimulating = false; }, 250);
    },

    resetSimulation() {
      this.simulatedTotal = 0;
      this.popCounts = {};
    }
  };
}

// ==========================================================================
// 4. SIMULADOR INTERATIVO 2: MITOSE CELULAR DINÂMICA (CANVAS 2D)
// ==========================================================================
class MitosisSimulator {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.progress = 0; // 0.0 a 100.0%
    this.isPlaying = false;
    this.speed = 0.35; // Incremento de progresso por quadro
    this.animationFrameId = null;

    this.fases = [
      { name: 'Interfase (Fase G2)', start: 0, end: 18, desc: 'A célula cresce, duplica seu DNA na fase S e sintetiza proteínas nos centrossomos. A cromatina encontra-se descondensada no núcleo delimitado pela carioteca.' },
      { name: 'Prófase', start: 18, end: 38, desc: 'Os cromossomos condensam-se tornando-se visíveis. Cada cromossomo é formado por duas cromátides-irmãs unidas pelo centrômero. A carioteca começa a se fragmentar e os centrossomos migram para os polos.' },
      { name: 'Metáfase', start: 38, end: 60, desc: 'Os cromossomos atingem seu grau máximo de condensação e se alinham no plano equatorial da célula (placa metafásica), presos às fibras do fuso mitótico.' },
      { name: 'Anáfase', start: 60, end: 80, desc: 'As coesinas do centrômero se rompem e as fibras do fuso encurtam-se, tracionando as cromátides-irmãs (agora cromossomos-filhos) para os polos opostos da célula.' },
      { name: 'Telófase & Citocinese', start: 80, end: 100, desc: 'Os cromossomos chegam aos polos e se descondensam. Uma nova carioteca se reconstitui em torno de cada conjunto. O anel contrátil de actina estrangula o citoplasma, formando 2 células-filhas geneticamente idênticas (2n).' }
    ];

    this.bindEvents();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.draw();
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio || 600;
    this.canvas.height = (rect.width * 0.55) * window.devicePixelRatio || 330;
    this.scale = window.devicePixelRatio || 1;
    this.draw();
  }

  bindEvents() {
    const playBtn = document.getElementById('mitosis-play');
    const resetBtn = document.getElementById('mitosis-reset');
    const nextBtn = document.getElementById('mitosis-next');
    const prevBtn = document.getElementById('mitosis-prev');
    const slider = document.getElementById('mitosis-slider');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        this.isPlaying = !this.isPlaying;
        playBtn.innerHTML = this.isPlaying 
          ? '<svg class="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Pausar' 
          : '<svg class="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Iniciar';
        if (this.isPlaying) this.loop();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.progress = 0;
        this.updateUI();
        this.draw();
      });
    }

    if (slider) {
      slider.addEventListener('input', (e) => {
        this.progress = parseFloat(e.target.value);
        this.updateUI();
        this.draw();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const currentIdx = this.getCurrentPhaseIndex();
        if (currentIdx < this.fases.length - 1) {
          this.progress = this.fases[currentIdx + 1].start + 1;
        } else {
          this.progress = 100;
        }
        this.updateUI();
        this.draw();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const currentIdx = this.getCurrentPhaseIndex();
        if (currentIdx > 0) {
          this.progress = this.fases[currentIdx - 1].start + 1;
        } else {
          this.progress = 0;
        }
        this.updateUI();
        this.draw();
      });
    }
  }

  getCurrentPhaseIndex() {
    return this.fases.findIndex(f => this.progress >= f.start && this.progress <= f.end);
  }

  loop() {
    if (!this.isPlaying) return;
    this.progress += this.speed;
    if (this.progress > 100) {
      this.progress = 0;
    }
    this.updateUI();
    this.draw();
    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  updateUI() {
    const slider = document.getElementById('mitosis-slider');
    if (slider) slider.value = this.progress;

    const phase = this.fases.find(f => this.progress >= f.start && this.progress <= f.end) || this.fases[0];
    const titleEl = document.getElementById('mitosis-phase-title');
    const descEl = document.getElementById('mitosis-phase-desc');
    const badgeEl = document.getElementById('mitosis-ploidy-badge');

    if (titleEl) titleEl.textContent = phase.name;
    if (descEl) descEl.textContent = phase.desc;
    if (badgeEl) {
      if (this.progress >= 90) {
        badgeEl.textContent = '2 Células Filhas (2n = 4) - Idênticas';
      } else {
        badgeEl.textContent = 'Célula Somática Diplóide (2n = 4 cromátides duplicadas)';
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const p = this.progress;

    // Fundo do laboratório citológico
    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    // 1. Membrana Celular (Estica e divide na Citocinese)
    ctx.save();
    ctx.lineWidth = 4 * this.scale;
    ctx.strokeStyle = isDark ? '#3b82f6' : '#2563eb';
    ctx.fillStyle = isDark ? 'rgba(59, 130, 246, 0.07)' : 'rgba(219, 234, 254, 0.45)';

    if (p < 75) {
      // Célula única arredondada
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.38, h * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Citocinese com estrangulamento por anel contrátil
      const t = (p - 75) / 25; // 0.0 a 1.0
      const sep = t * (w * 0.22);
      const pinch = Math.sin(t * Math.PI) * (h * 0.28) + t * (h * 0.35);

      // Célula esquerda
      ctx.beginPath();
      ctx.ellipse(cx - sep, cy, w * 0.22, h * 0.40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Célula direita
      ctx.beginPath();
      ctx.ellipse(cx + sep, cy, w * 0.22, h * 0.40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Indicação do anel de estrangulamento
      if (t < 0.85) {
        ctx.strokeStyle = '#ef4444';
        ctx.setLineDash([4 * this.scale, 4 * this.scale]);
        ctx.beginPath();
        ctx.moveTo(cx, cy - h * 0.38 + pinch);
        ctx.lineTo(cx, cy + h * 0.38 - pinch);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();

    // 2. Fibras do Fuso Mitótico e Centrossomos (Metáfase e Anáfase)
    if (p >= 25 && p <= 85) {
      const leftPole = cx - w * 0.32;
      const rightPole = cx + w * 0.32;

      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(100, 116, 139, 0.4)';
      ctx.lineWidth = 1.5 * this.scale;

      // Fibras convergindo para os cromossomos
      [-50, -20, 20, 50].forEach(offsetY => {
        ctx.beginPath();
        ctx.moveTo(leftPole, cy);
        ctx.lineTo(cx, cy + offsetY * this.scale);
        ctx.lineTo(rightPole, cy);
        ctx.stroke();
      });

      // Centrossomos (Polos)
      ctx.fillStyle = '#f59e0b';
      [leftPole, rightPole].forEach(px => {
        ctx.beginPath();
        ctx.arc(px, cy, 7 * this.scale, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 3. Carioteca (Envelope Nuclear)
    if (p < 25 || p > 85) {
      ctx.save();
      ctx.strokeStyle = isDark ? '#a855f7' : '#9333ea';
      ctx.lineWidth = 2.5 * this.scale;
      ctx.setLineDash([6 * this.scale, 4 * this.scale]);

      if (p < 25) {
        // Carioteca única intacta
        const fade = p > 18 ? 1 - (p - 18) / 7 : 1;
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.arc(cx, cy, h * 0.28, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Duas novas cariotecas se reconstituindo
        const fade = (p - 85) / 15;
        const sep = (w * 0.22);
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.arc(cx - sep, cy, h * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + sep, cy, h * 0.24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Cromossomos Dinâmicos
    this.drawMitosisChromosomes(ctx, cx, cy, w, h, p, isDark);
  }

  drawMitosisChromosomes(ctx, cx, cy, w, h, p, isDark) {
    const scale = this.scale;
    ctx.save();

    // Cores dos 2 pares homólogos (Paternos: azul; Maternos: rosa/vermelho)
    const cBlue = '#3b82f6';
    const cRed = '#ec4899';
    const cCyan = '#06b6d4';
    const cAmber = '#f97316';

    if (p < 18) {
      // Interfase: Fios delgados de cromatina emaranhados
      ctx.strokeStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      for (let i = 0; i < 30; i++) {
        const angle = i * 0.5;
        const rad = 25 * scale + Math.sin(i * 3) * 20 * scale;
        const x = cx + Math.cos(angle) * rad;
        const y = cy + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (p >= 18 && p < 38) {
      // Prófase: Cromossomos se condensam e aparecem em 'X' soltos
      const t = (p - 18) / 20;
      const positions = [
        { x: cx - 40 * scale, y: cy - 30 * scale, col: cBlue, size: 28 },
        { x: cx + 35 * scale, y: cy - 25 * scale, col: cRed, size: 28 },
        { x: cx - 25 * scale, y: cy + 30 * scale, col: cCyan, size: 20 },
        { x: cx + 30 * scale, y: cy + 35 * scale, col: cAmber, size: 20 }
      ];
      positions.forEach(pos => this.drawChromosomeX(ctx, pos.x, pos.y, pos.col, pos.size * scale));
    } else if (p >= 38 && p < 60) {
      // Metáfase: Alinhados no plano equatorial central (x = cx)
      const chroms = [
        { y: cy - 65 * scale, col: cBlue, size: 30 },
        { y: cy - 22 * scale, col: cRed, size: 30 },
        { y: cy + 22 * scale, col: cCyan, size: 22 },
        { y: cy + 65 * scale, col: cAmber, size: 22 }
      ];
      chroms.forEach(c => this.drawChromosomeX(ctx, cx, c.y, c.col, c.size * scale));
    } else if (p >= 60 && p < 85) {
      // Anáfase: Separação das cromátides-irmãs (forma em 'V' puxadas para os polos)
      const t = (p - 60) / 25; // 0.0 a 1.0
      const travel = t * (w * 0.22);
      const rows = [
        { y: cy - 65 * scale, col: cBlue, size: 26 },
        { y: cy - 22 * scale, col: cRed, size: 26 },
        { y: cy + 22 * scale, col: cCyan, size: 18 },
        { y: cy + 65 * scale, col: cAmber, size: 18 }
      ];
      rows.forEach(r => {
        // Cromátide indo para a esquerda (V voltado para esquerda < )
        this.drawChromatidV(ctx, cx - travel, r.y, r.col, r.size * scale, 'left');
        // Cromátide indo para a direita (V voltado para direita > )
        this.drawChromatidV(ctx, cx + travel, r.y, r.col, r.size * scale, 'right');
      });
    } else {
      // Telófase: Cromossomos descondensando nos núcleos das duas células filhas
      const sep = (w * 0.22);
      const rows = [
        { y: cy - 40 * scale, col: cBlue },
        { y: cy - 10 * scale, col: cRed },
        { y: cy + 15 * scale, col: cCyan },
        { y: cy + 40 * scale, col: cAmber }
      ];
      // Célula esquerda
      rows.forEach(r => this.drawChromosomeX(ctx, cx - sep, r.y, r.col, 16 * scale));
      // Célula direita
      rows.forEach(r => this.drawChromosomeX(ctx, cx + sep, r.y, r.col, 16 * scale));
    }

    ctx.restore();
  }

  drawChromosomeX(ctx, x, y, color, size) {
    ctx.save();
    ctx.lineWidth = 4 * this.scale;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    const s = size / 2;
    // Braço 1
    ctx.beginPath();
    ctx.moveTo(x - s * 0.7, y - s);
    ctx.lineTo(x + s * 0.7, y + s);
    ctx.stroke();
    // Braço 2
    ctx.beginPath();
    ctx.moveTo(x + s * 0.7, y - s);
    ctx.lineTo(x - s * 0.7, y + s);
    ctx.stroke();
    // Centrômero
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 3 * this.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawChromatidV(ctx, x, y, color, size, dir) {
    ctx.save();
    ctx.lineWidth = 4 * this.scale;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    const s = size / 2;
    const sign = dir === 'left' ? -1 : 1;

    ctx.beginPath();
    ctx.moveTo(x + sign * s * 0.8, y - s);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sign * s * 0.8, y + s);
    ctx.stroke();

    // Centrômero
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 3 * this.scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ==========================================================================
// 5. SIMULADOR INTERATIVO 3: MEIOSE I & II COM CROSSING-OVER (CANVAS 2D)
// ==========================================================================
class MeiosisSimulator {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.progress = 0; // 0.0 a 100.0%
    this.isPlaying = false;
    this.speed = 0.30;
    this.animationFrameId = null;

    this.fases = [
      { name: 'Prófase I (Crossing-Over / Recombinação)', start: 0, end: 25, desc: 'Os cromossomos homólogos pareiam-se (sinapse) formando bivalentes ou tétrades. Ocorre o Crossing-Over: troca física de fragmentos de DNA entre cromátides não-irmãs, base molecular da diversidade biológica!' },
      { name: 'Metáfase I & Anáfase I (Divisão Reducional)', start: 25, end: 50, desc: 'Os pares homólogos se organizam na placa equatorial. Na anáfase I, os CROMOSSOMOS HOMÓLOGOS se separam inteiros (as cromátides-irmãs permanecem unidas). Redução cromossômica de 2n para n!' },
      { name: 'Telófase I & Intercinese', start: 50, end: 68, desc: 'Formam-se 2 células intermediárias haploides (n), contendo cromossomos ainda duplicados em duas cromátides recombinantes. Não há duplicação de DNA antes da Meiose II.' },
      { name: 'Meiose II (Divisão Equacional)', start: 68, end: 100, desc: 'As duas células realizam a Meiose II: na Anáfase II, as CROMÁTIDES-IRMÃS finalmente se separam, resultando em 4 gametas haploides (n), cada um com patrimônio genético único e exclusivo!' }
    ];

    this.bindEvents();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.draw();
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio || 600;
    this.canvas.height = (rect.width * 0.55) * window.devicePixelRatio || 330;
    this.scale = window.devicePixelRatio || 1;
    this.draw();
  }

  bindEvents() {
    const playBtn = document.getElementById('meiosis-play');
    const resetBtn = document.getElementById('meiosis-reset');
    const nextBtn = document.getElementById('meiosis-next');
    const prevBtn = document.getElementById('meiosis-prev');
    const slider = document.getElementById('meiosis-slider');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        this.isPlaying = !this.isPlaying;
        playBtn.innerHTML = this.isPlaying 
          ? '<svg class="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Pausar' 
          : '<svg class="w-5 h-5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Iniciar';
        if (this.isPlaying) this.loop();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.progress = 0;
        this.updateUI();
        this.draw();
      });
    }

    if (slider) {
      slider.addEventListener('input', (e) => {
        this.progress = parseFloat(e.target.value);
        this.updateUI();
        this.draw();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const currentIdx = this.getCurrentPhaseIndex();
        if (currentIdx < this.fases.length - 1) {
          this.progress = this.fases[currentIdx + 1].start + 1;
        } else {
          this.progress = 100;
        }
        this.updateUI();
        this.draw();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const currentIdx = this.getCurrentPhaseIndex();
        if (currentIdx > 0) {
          this.progress = this.fases[currentIdx - 1].start + 1;
        } else {
          this.progress = 0;
        }
        this.updateUI();
        this.draw();
      });
    }
  }

  getCurrentPhaseIndex() {
    return this.fases.findIndex(f => this.progress >= f.start && this.progress <= f.end);
  }

  loop() {
    if (!this.isPlaying) return;
    this.progress += this.speed;
    if (this.progress > 100) {
      this.progress = 0;
    }
    this.updateUI();
    this.draw();
    this.animationFrameId = requestAnimationFrame(() => this.loop());
  }

  updateUI() {
    const slider = document.getElementById('meiosis-slider');
    if (slider) slider.value = this.progress;

    const phase = this.fases.find(f => this.progress >= f.start && this.progress <= f.end) || this.fases[0];
    const titleEl = document.getElementById('meiosis-phase-title');
    const descEl = document.getElementById('meiosis-phase-desc');
    const badgeEl = document.getElementById('meiosis-ploidy-badge');

    if (titleEl) titleEl.textContent = phase.name;
    if (descEl) descEl.textContent = phase.desc;
    if (badgeEl) {
      if (this.progress < 45) {
        badgeEl.textContent = 'Ploidia: 2n = 4 (Célula Mãe Diplóide Germinativa)';
      } else if (this.progress < 75) {
        badgeEl.textContent = 'Ploidia: n = 2 (2 Células Filhas Intermediárias Haploides)';
      } else {
        badgeEl.textContent = 'Ploidia: n = 2 (4 Gametas Finais Haploides com Recombinação)';
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const p = this.progress;
    const isDark = document.documentElement.classList.contains('dark');

    ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    // Desenha as células conforme a fase da Meiose
    ctx.save();
    ctx.lineWidth = 3.5 * this.scale;
    ctx.strokeStyle = isDark ? '#10b981' : '#059669';
    ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.06)' : 'rgba(209, 250, 229, 0.45)';

    if (p < 48) {
      // 1 Célula Diplóide Mãe
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.38, h * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p >= 48 && p < 75) {
      // 2 Células da Telófase I
      const sep = w * 0.22;
      ctx.beginPath();
      ctx.ellipse(cx - sep, cy, w * 0.20, h * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx + sep, cy, w * 0.20, h * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // 4 Células Gaméticas Finais da Meiose II
      const sepX = w * 0.24;
      const sepY = h * 0.24;
      [
        { x: cx - sepX, y: cy - sepY },
        { x: cx + sepX, y: cy - sepY },
        { x: cx - sepX, y: cy + sepY },
        { x: cx + sepX, y: cy + sepY }
      ].forEach(pos => {
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, w * 0.16, h * 0.20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
    ctx.restore();

    // Desenho dos cromossomos e do Crossing-Over
    this.drawMeiosisChromosomes(ctx, cx, cy, w, h, p, isDark);
  }

  drawMeiosisChromosomes(ctx, cx, cy, w, h, p, isDark) {
    const scale = this.scale;
    const cRed = '#f43f5e';  // Origem Materna
    const cBlue = '#3b82f6'; // Origem Paterna

    if (p < 25) {
      // Prófase I: Sinapse e Crossing-Over
      // Dois cromossomos homólogos emparelhados bem próximos no centro
      const offset = 14 * scale;
      const t = p / 25; // 0.0 a 1.0
      const isCrossing = t > 0.5;

      // Homólogo Paterno (Azul)
      this.drawHomolog(ctx, cx - offset, cy, cBlue, 34 * scale, isCrossing ? cRed : null, 'right');
      // Homólogo Materno (Vermelho)
      this.drawHomolog(ctx, cx + offset, cy, cRed, 34 * scale, isCrossing ? cBlue : null, 'left');

      // Destaque visual para o quiasma
      if (isCrossing) {
        ctx.save();
        ctx.fillStyle = '#f59e0b';
        ctx.font = `bold ${12 * scale}px Outfit, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('✨ Crossing-Over (Quiasma)', cx, cy - 38 * scale);
        ctx.restore();
      }
    } else if (p >= 25 && p < 48) {
      // Metáfase I e Anáfase I (Separação de Homólogos Inteiros)
      const t = (p - 25) / 23;
      const travel = t * (w * 0.20);

      // Homólogo Paterno recombinado viajando para a esquerda
      this.drawHomolog(ctx, cx - 18 * scale - travel, cy, cBlue, 32 * scale, cRed, 'right');
      // Homólogo Materno recombinado viajando para a direita
      this.drawHomolog(ctx, cx + 18 * scale + travel, cy, cRed, 32 * scale, cBlue, 'left');
    } else if (p >= 48 && p < 75) {
      // Intercinese / Metáfase II: Cada célula com 1 cromossomo duplicado
      const sep = w * 0.22;
      this.drawHomolog(ctx, cx - sep, cy, cBlue, 28 * scale, cRed, 'right');
      this.drawHomolog(ctx, cx + sep, cy, cRed, 28 * scale, cBlue, 'left');
    } else {
      // Anáfase II e 4 Gametas Finais: Cromátides simples separadas em cada gameta
      const sepX = w * 0.24;
      const sepY = h * 0.24;

      // Gameta 1: Paterno Não-recombinante
      this.drawSingleChromatid(ctx, cx - sepX, cy - sepY, cBlue, 20 * scale);
      // Gameta 2: Paterno Recombinante (com ponta vermelha)
      this.drawSingleChromatid(ctx, cx + sepX, cy - sepY, cBlue, 20 * scale, cRed);
      // Gameta 3: Materno Recombinante (com ponta azul)
      this.drawSingleChromatid(ctx, cx - sepX, cy + sepY, cRed, 20 * scale, cBlue);
      // Gameta 4: Materno Não-recombinante
      this.drawSingleChromatid(ctx, cx + sepX, cy + sepY, cRed, 20 * scale);
    }
  }

  drawHomolog(ctx, x, y, mainColor, size, crossoverColor, crossSide) {
    const scale = this.scale;
    const s = size / 2;
    ctx.save();
    ctx.lineWidth = 5 * scale;
    ctx.lineCap = 'round';

    // Cromátide 1 (Externa, cor pura)
    ctx.strokeStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.6, y - s);
    ctx.lineTo(x, y);
    ctx.lineTo(x - s * 0.6, y + s);
    ctx.stroke();

    // Cromátide 2 (Interna, que participa do crossing)
    ctx.strokeStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.6, y - s);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Se houve crossing-over, a ponta inferior tem cor trocada
    if (crossoverColor) {
      ctx.strokeStyle = crossoverColor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s * 0.6, y + s);
      ctx.stroke();
    } else {
      ctx.strokeStyle = mainColor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s * 0.6, y + s);
      ctx.stroke();
    }

    // Centrômero
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 3.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSingleChromatid(ctx, x, y, mainColor, size, tipColor) {
    const scale = this.scale;
    const s = size / 2;
    ctx.save();
    ctx.lineWidth = 4.5 * scale;
    ctx.lineCap = 'round';

    // Parte superior
    ctx.strokeStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Parte inferior (com ou sem crossing)
    ctx.strokeStyle = tipColor || mainColor;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + s);
    ctx.stroke();

    // Centrômero
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Inicializador de instâncias das simulações do ciclo celular
window.addEventListener('DOMContentLoaded', () => {
  window.simMitosis = new MitosisSimulator('canvas-mitosis');
  window.simMeiosis = new MeiosisSimulator('canvas-meiosis');
});

// ==========================================================================
// 6. MÓDULO DE FIXAÇÃO: QUIZ INTERATIVO (BNCC 9º ANO)
// ==========================================================================
function quizModule() {
  return {
    currentQuestion: 0,
    selectedOption: null,
    isAnswered: false,
    score: 0,
    completed: false,

    questions: [
      {
        question: "Por que Gregor Mendel escolheu a ervilha-de-cheiro (Pisum sativum) para seus experimentos pioneiros de hibridação?",
        options: [
          "Porque ela possui autofecundação natural protegida (cleistogamia), ciclo de vida rápido e caracteres dicotômicos nítidos e contrastantes.",
          "Porque era a única planta que possuía cromossomos sexuais conhecidos no século XIX.",
          "Porque as ervilhas se reproduzem exclusivamente por clonagem assexuada, garantindo filhotes idênticos.",
          "Porque suas flores são polinizadas apenas pelo vento, evitando o cruzamento manual."
        ],
        correct: 0,
        explanation: "Pisum sativum possui autofecundação natural em flores fechadas (evitando polinização indesejada), ciclo curto, grande produção de sementes e caracteres binários claros (amarela/verde, lisa/rugosa)."
      },
      {
        question: "Na 1ª Lei de Mendel (Lei da Segregação dos Fatores), qual é a proporção fenotípica esperada na geração F2 resultante da autofecundação de heterozigotos (Aa x Aa)?",
        options: [
          "1 Dominante : 2 Intermediários : 1 Recessivo",
          "3 Dominantes : 1 Recessivo (proporção 3:1)",
          "9 Dominantes : 3 Recessivos : 3 Mistos : 1 Nulo",
          "100% de indivíduos idênticos ao genitor puro recessivo"
        ],
        correct: 1,
        explanation: "O cruzamento Aa x Aa produz os genótipos 1 AA : 2 Aa : 1 aa (proporção 1:2:1). Como AA e Aa expressam o fenótipo dominante, o fenótipo resultante é de 3 dominantes para 1 recessivo (75% vs 25%)."
      },
      {
        question: "Ao cruzar ervilhas dihíbridas amarelas e lisas (VvRr x VvRr), qual é a clássica proporção fenotípica observada na descendência F2 segundo a 2ª Lei de Mendel?",
        options: [
          "1 : 1 : 1 : 1",
          "3 : 1",
          "9 Amarelas-Lisas : 3 Amarelas-Rugosas : 3 Verdes-Lisas : 1 Verde-Rugosa (9:3:3:1)",
          "12 Dominantes : 4 Recessivos"
        ],
        correct: 2,
        explanation: "Como os genes para cor (V/v) e forma (R/r) segregam independentemente, a multiplicação das probabilidades (3:1) x (3:1) gera a distribuição clássica 9:3:3:1."
      },
      {
        question: "Qual evento exclusivo da Meiose I é o principal responsável pela geração de variabilidade genética através da recombinação de fragmentos cromossômicos?",
        options: [
          "A divisão do centrômero na Anáfase II.",
          "O Crossing-Over (permutação) entre cromátides não-irmãs na Prófase I.",
          "A descondensação da cromatina na Telófase II.",
          "A citocinese mediada por filamentos de actina."
        ],
        correct: 1,
        explanation: "Na Prófase I da Meiose, os cromossomos homólogos pareiam-se (sinapse) e trocam fragmentos de DNA (crossing-over), criando novas combinações alélicas inexistentes nos genitores."
      },
      {
        question: "Quantos pares de cromossomos compõem o cariótipo diplóide típico da espécie humana e qual par determina o sexo biológico cromossômico?",
        options: [
          "23 pares totais (22 pares autossômicos e o 23º par sexual XX ou XY).",
          "46 pares totais (45 autossômicos e 1 sexual).",
          "12 pares totais distribuídos igualmente entre autossomos e sexuais.",
          "23 cromossomos no total em todas as células do corpo."
        ],
        correct: 0,
        explanation: "Células somáticas humanas possuem 46 cromossomos organizados em 23 pares: 22 pares de autossomos (iguais em ambos os sexos) e 1 par sexual (XX na mulher, XY no homem)."
      },
      {
        question: "A Síndrome de Down é uma aneuploidia humana comum decorrente de qual evento citogenético?",
        options: [
          "Monossomia do cromossomo X (45, X0).",
          "Trissomia do cromossomo 21 (presença de 3 cópias do cromossomo 21 por não-disjunção meiótica).",
          "Mutação pontual no gene da hemoglobina.",
          "Deleção completa do cromossomo Y."
        ],
        correct: 1,
        explanation: "A Síndrome de Down decorre da trissomia do 21 (47 cromossomos no cariograma), em geral causada pela não-disjunção do par 21 durante a meiose dos gametas."
      },
      {
        question: "Qual é a diferença biológica fundamental entre a Mitose e a Meiose?",
        options: [
          "A Mitose gera 4 células haploides geneticamente diferentes; a Meiose gera 2 células idênticas.",
          "A Mitose mantém a ploidia (2n -> 2n) para crescimento/regeneração; a Meiose reduz a ploidia (2n -> n) para produzir gametas com variabilidade.",
          "A Mitose só ocorre em bactérias procariontes; a Meiose só ocorre em vegetais.",
          "A Mitose duplica o número cromossômico para 4n permanentemente."
        ],
        correct: 1,
        explanation: "A Mitose é uma divisão equacional (conserva o número 2n de cromossomos) para renovação tecidual. A Meiose é reducional seguida de equacional (2n -> n), formando gametas haploides."
      },
      {
        question: "Em que consiste a tecnologia revolucionária de edição gênica CRISPR-Cas9?",
        options: [
          "Um método químico para clonar organismos inteiros em placas de petri.",
          "Uma técnica de 'tesoura molecular' guiada por RNA capaz de cortar e editar sequências específicas de DNA com altíssima precisão.",
          "Um pesticida sintético usado para eliminar pragas agrícolas sem alterar genes.",
          "Um processo de hibridização de sementes similar ao utilizado por Mendel no século XIX."
        ],
        correct: 1,
        explanation: "Descoberto no sistema imune adaptativo de bactérias contra vírus, o sistema CRISPR-Cas9 usa um RNA-guia para localizar um trecho exato de DNA e a enzima Cas9 para cortá-lo e permitir edição dirigida."
      },
      {
        question: "O que são Alimentos Transgênicos (OGMs)?",
        options: [
          "Alimentos que receberam genes de outra espécie por técnicas de engenharia genética para expressar características benéficas (ex: resistência a pragas ou maior valor nutricional).",
          "Alimentos que foram banidos mundialmente por alterarem o DNA de quem os consome.",
          "Plantas cultivadas apenas com adubos orgânicos sem agrotóxicos.",
          "Frutas que tiveram suas sementes removidas exclusivamente por seleção artificial milenar."
        ],
        correct: 0,
        explanation: "Transgênicos são organismos que incorporaram genes heterólogos (de outras espécies), como o milho Bt (que produz proteína inseticida natural contra lagartas) ou o arroz dourado (com pró-vitamina A)."
      },
      {
        question: "Se um homem com daltonismo (herança recessiva ligada ao cromossomo X, X^d Y) tiver filhos com uma mulher homozigota para a visão normal (X^D X^D), qual a probabilidade de um filho do sexo masculino nascer daltônico?",
        options: [
          "100% de chance.",
          "50% de chance.",
          "0% de chance (nenhum filho homem será daltônico, pois recebe o cromossomo Y do pai e o X^D normal da mãe).",
          "75% de chance."
        ],
        correct: 2,
        explanation: "O pai transmite o cromossomo Y a todos os seus filhos homens. Como a mãe é X^D X^D, todos os filhos homens recebem o alelo normal X^D da mãe (genótipo X^D Y), enxergando cores normalmente!"
      }
    ],

    selectOption(index) {
      if (this.isAnswered) return;
      this.selectedOption = index;
      this.isAnswered = true;
      if (index === this.questions[this.currentQuestion].correct) {
        this.score++;
      }
    },

    nextQuestion() {
      if (this.currentQuestion < this.questions.length - 1) {
        this.currentQuestion++;
        this.selectedOption = null;
        this.isAnswered = false;
      } else {
        this.completed = true;
      }
    },

    restartQuiz() {
      this.currentQuestion = 0;
      this.selectedOption = null;
      this.isAnswered = false;
      this.score = 0;
      this.completed = false;
    }
  };
}

// ==========================================================================
// 7. MÓDULO DOS FLASHCARDS 3D DE MEMORIZAÇÃO ATIVA
// ==========================================================================
function flashcardsModule() {
  return {
    cards: [
      { front: 'Gene', back: 'Segmento funcional de DNA que contém as instruções bioquímicas para a síntese de uma cadeia polipeptídica (proteína) ou RNA.' },
      { front: 'Lócus Gênico', back: 'Posição física exata e invariável que um gene específico ocupa ao longo de um determinado cromossomo.' },
      { front: 'Alelos', back: 'Formas alternativas de um mesmo gene que ocupam o mesmo lócus em cromossomos homólogos e determinam variações do mesmo caráter.' },
      { front: 'Homozigoto (Puro)', back: 'Indivíduo que possui dois alelos idênticos para um determinado lócus gênico (ex: AA ou aa).' },
      { front: 'Heterozigoto (Híbrido)', back: 'Indivíduo que possui dois alelos diferentes para o mesmo lócus gênico (ex: Aa ou Vv).' },
      { front: 'Genótipo vs. Fenótipo', back: 'Genótipo é o conjunto de genes herdados (constituição alélica). Fenótipo são as características observáveis resultantes da interação entre genótipo e ambiente (F = G + E).' },
      { front: 'Dominância Completa', back: 'Condição em que o alelo dominante mascara totalmente a manifestação fenotípica do alelo recessivo no estado heterozigoto (Aa tem o mesmo fenótipo de AA).' },
      { front: 'Cruzamento-Teste', back: 'Cruzamento de um indivíduo de fenótipo dominante com outro homozigoto recessivo (aa) para identificar se o dominante é puro (AA) ou heterozigoto (Aa).' },
      { front: 'Cromossomos Homólogos', back: 'Pares de cromossomos com o mesmo tamanho, morfologia e sequência de locos gênicos, sendo um herdado da mãe e outro do pai.' },
      { front: 'Crossing-Over', back: 'Troca recíproca de fragmentos de DNA entre cromátides não-irmãs de homólogos na Prófase I da Meiose, originando novas combinações genéticas.' },
      { front: 'Aneuploidia', back: 'Alteração numérica do cariótipo caracterizada pelo ganho ou perda de um ou poucos cromossomos individuais (ex: Trissomia 21 ou Monossomia X).' },
      { front: 'CRISPR-Cas9', back: 'Sistema de engenharia genética guiado por RNA capaz de clivar o DNA em sequências exatas para edição, deleção ou inserção precisa de genes.' }
    ],
    flipped: {}
  };
}
