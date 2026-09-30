// FogueteLab — Simulador Interativo de Foguetes de Garrafa PET
// =============================================================

// ==========================================
// 1. CONSTANTES FÍSICAS & CÁLCULOS
// ==========================================
// ==========================================
// 1. CONSTANTES FÍSICAS & CÁLCULOS (CALIBRADO PARA ROLHA DE VINHO)
// ==========================================
const PSI_PA = 6894.76;
const P_ATM = 101325;       // Pa (pressão atmosférica)
const G = 9.81;              // m/s² (gravidade)
const RHO_LIQ = 1020;       // kg/m³ (densidade vinagre ≈ água)
const RHO_AR = 1.225;       // kg/m³ (densidade do ar)
const D_BOCAL = 0.021;      // m (gargalo PET = 21 mm)
const A_BOCAL = Math.PI * D_BOCAL * D_BOCAL / 4;
const A_FRONTAL = Math.PI * 0.045 * 0.045; // m² (raio da garrafa ≈ 4.5 cm)
const M_ESTRUTURA = 0.140;  // kg (garrafa PET + aletas + coifa + rolha)
const RAMPA = 0.4;          // m (comprimento do trilho-guia de lançamento)
const P_CORK_MAX_PSI = 16.5; // PSI (limite de retenção por atrito de uma rolha de cortiça/vinho comum)

// Pressão interna teórica gerada pela reação química (em PSI)
// Considera vinagre comercial a 4% (0.666 mol ácido/L) reagindo com bicarbonato
function calcPressaoQuimica(vVinagre, vGarrafa) {
    const vGasL = Math.max(0.1, vGarrafa - vVinagre);
    const molesAcido = vVinagre * 0.666;
    // P = (n * R * T) / V
    const pPa = (molesAcido * 8.314 * 295) / (vGasL * 1e-3);
    const pPsi = pPa / PSI_PA;
    return pPsi;
}

// Pressão efetiva de disparo (limitada pelo limite de escape da rolha de vinho)
function calcPressaoDisparo(vVinagre, bicarb, vGarrafa) {
    const pTeorica = calcPressaoQuimica(vVinagre, vGarrafa);
    const idealBicarb = calcBicarbIdeal(vVinagre);
    const rendimento = Math.min(1.0, Math.max(0.05, bicarb / Math.max(0.1, idealBicarb)));
    const pGerada = pTeorica * rendimento;
    // A rolha de vinho escapa quando atinge seu limite de fricção (~18.5 PSI)
    const pEfetiva = Math.min(pGerada, P_CORK_MAX_PSI);
    return { pGerada, pEfetiva, rendimento };
}

// Massa ideal de bicarbonato (g) para dado volume de vinagre (L)
// 1 mol ácido (1.5L vinagre 4%) precisa de 1 mol NaHCO3 (84g) => 56g/L
function calcBicarbIdeal(vVinagre) {
    return 56.03 * vVinagre;
}

// ==========================================
// 2. EFEITOS SONOROS (Web Audio API)
// ==========================================
class SomFoguete {
    constructor() { this.ctx = null; }

    init() {
        if (!this.ctx) {
            const C = window.AudioContext || window.webkitAudioContext;
            if (C) this.ctx = new C();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }

    chiado() {
        this.init();
        if (!this.ctx) return;
        try {
            const dur = 0.2;
            const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
            const d = buf.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const filt = this.ctx.createBiquadFilter();
            filt.type = 'bandpass'; filt.frequency.value = 1400;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
            src.connect(filt); filt.connect(gain); gain.connect(this.ctx.destination);
            src.start();
        } catch (e) {}
    }

    lancamento() {
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(260, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(28, this.ctx.currentTime + 0.4);
            gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(); osc.stop(this.ctx.currentTime + 0.4);
        } catch (e) {}
    }
}
const som = new SomFoguete();

// ==========================================
// 3. ALPINE.JS — ESTADO DA APLICAÇÃO
// ==========================================
document.addEventListener('alpine:init', () => {
    Alpine.data('fogueteLab', () => ({
        darkMode: true,

        // Parâmetros do Foguete (padrão otimizado para rolha)
        vinegar: 0.6,
        bicarb: 34,
        bottleVol: 2.105,
        angle: 42,
        drag: true,

        // Quiz
        quizScore: null,
        quizAnswers: [null, null, null, null, null],
        quizQuestions: [
            {
                q: 'O que acontece se colocarmos vinagre demais na garrafa?',
                options: [
                    'A pressão aumenta infinitamente e o foguete vai mais longe.',
                    'Sobra pouco espaço para o gás e o foguete fica pesado, voando menos.',
                    'O vinagre perde o ácido e a reação para.',
                    'A garrafa explode antes do lançamento.'
                ],
                correct: 1
            },
            {
                q: 'Por que a pressão dentro da garrafa com rolha comum não aumenta indefinidamente?',
                options: [
                    'Porque o vinagre congela.',
                    'Porque a temperatura cai a zero.',
                    'Porque a rolha escapa quando a pressão vence o atrito (~18 PSI).',
                    'Porque o gás escapa pelo plástico.'
                ],
                correct: 2
            },
            {
                q: 'Qual é o papel do líquido (vinagre + água) no lançamento?',
                options: [
                    'Só serve para lubrificar o bocal.',
                    'É a massa de reação: ao ser expulso com força, empurra o foguete para a frente (3ª Lei de Newton).',
                    'Serve para resfriar a garrafa.',
                    'Diminui a gravidade dentro da garrafa.'
                ],
                correct: 1
            },
            {
                q: 'Qual a quantidade ideal aproximada de bicarbonato para 1 litro de vinagre comercial?',
                options: [
                    '100 gramas.',
                    'Aproximadamente 56 gramas.',
                    '10 gramas.',
                    '1 grama.'
                ],
                correct: 1
            },
            {
                q: 'Por que o ângulo ideal de maior alcance é ~42° e não 45°?',
                options: [
                    'Porque 45° é azar.',
                    'Porque 42° é mais bonito esteticamente.',
                    'Porque a resistência do ar freia o foguete, e uma trajetória um pouco mais baixa reduz esse efeito.',
                    'Porque a gravidade é mais forte a 45°.'
                ],
                correct: 2
            }
        ],

        // Getters reativos
        get bicarbIdealVal() {
            return calcBicarbIdeal(this.vinegar).toFixed(1);
        },
        get bicarbStatus() {
            const ideal = parseFloat(this.bicarbIdealVal);
            const diff = this.bicarb - ideal;
            if (Math.abs(diff) <= 2) return { text: 'Proporção Ideal ✓', color: 'text-emerald-500 dark:text-emerald-400' };
            if (diff > 0) return { text: 'Bicarbonato em Excesso', color: 'text-amber-500 dark:text-amber-400' };
            return { text: 'Falta Bicarbonato', color: 'text-sky-500 dark:text-sky-400' };
        },

        init() {
            window.appStateRef = this;
            this.syncDark();
            this.$watch('darkMode', () => this.syncDark());
            this.$watch('vinegar', () => som.chiado());
            this.$watch('bicarb', () => som.chiado());
            setTimeout(() => this.renderMath(), 200);
        },

        syncDark() {
            document.documentElement.classList.toggle('dark', this.darkMode);
        },

        renderMath() {
            if (window.renderMathInElement) {
                window.renderMathInElement(document.body, {
                    delimiters: [
                        { left: '$$', right: '$$', display: true },
                        { left: '$', right: '$', display: false }
                    ],
                    throwOnError: false
                });
            }
        },

        applyPreset(tipo) {
            const presets = {
                maximo:  { vinegar: 0.6, bicarb: 34, bottleVol: 2.105, angle: 42,  drag: true  },
                vacuo:   { vinegar: 0.6, bicarb: 34, bottleVol: 2.105, angle: 45,  drag: false },
                pesado:  { vinegar: 1.3, bicarb: 73, bottleVol: 2.105, angle: 42,  drag: true  },
                fraco:   { vinegar: 0.25, bicarb: 14, bottleVol: 2.105, angle: 42, drag: true  }
            };
            const p = presets[tipo];
            if (p) Object.assign(this, p);
            som.chiado();
        },

        checkQuiz() {
            if (this.quizAnswers.includes(null)) {
                alert('Responda todas as perguntas antes de verificar!');
                return;
            }
            this.quizScore = this.quizAnswers.reduce((s, a, i) =>
                s + (a === this.quizQuestions[i].correct ? 1 : 0), 0);
        },

        launchRocket() {
            som.lancamento();
            window.launchSignal = true;
        }
    }));
});

// ==========================================
// 4. MOTOR DE FÍSICA — INTEGRAÇÃO 2D (MODELO ROLHA DE VINHO)
// ==========================================
function computeTrajectory(params) {
    const { vinegar, bicarb, bottleVol, angle, drag } = params;

    const vV = Math.max(0.05, vinegar);
    const vB = Math.max(vV + 0.1, bottleVol);

    // Pressão efetiva na saída da rolha
    const presInfo = calcPressaoDisparo(vV, bicarb, vB);
    const pGaugePSI = presInfo.pEfetiva;
    const pInit = P_ATM + pGaugePSI * PSI_PA;

    const vBotM3 = vB * 1e-3;
    const vVinM3 = vV * 1e-3;

    let mLiq = vVinM3 * RHO_LIQ;
    const mExc = Math.max(0, bicarb - calcBicarbIdeal(vV)) * 1e-3;
    let mTot = M_ESTRUTURA + mLiq + mExc;

    const rad = angle * Math.PI / 180;
    const Cd = drag ? 0.38 : 0;
    const vGasI = Math.max(1e-6, vBotM3 - vVinM3);

    let x = 0, y = 0, vx = 0, vy = 0, t = 0;
    const dt = 0.0008; // Passo temporal preciso
    const pts = [];
    let maxH = 0, peakV = 0;
    let apex = { x: 0, y: 0, t: 0 };
    const coeffDescarga = 0.88; // Eficiência do bocal aberto da garrafa

    for (let s = 0; s < 45000; s++) {
        t += dt;
        let thrust = 0, firing = false;

        if (mLiq > 0) {
            const vGas = Math.max(vGasI, vBotM3 - mLiq / RHO_LIQ);
            // Expansão politrópica do gás comprimido
            const pAbs = pInit * Math.pow(vGasI / vGas, 1.15);
            const dP = Math.max(0, pAbs - P_ATM);
            if (dP > 0) {
                const ve = coeffDescarga * Math.sqrt(2 * dP / RHO_LIQ);
                let dm = coeffDescarga * RHO_LIQ * A_BOCAL * ve * dt;
                if (dm > mLiq) dm = mLiq;
                thrust = coeffDescarga * coeffDescarga * 2 * A_BOCAL * dP;
                mLiq -= dm;
                mTot = M_ESTRUTURA + mLiq + mExc;
                firing = true;
            }
        }

        const spd = Math.sqrt(vx * vx + vy * vy);
        if (spd > peakV) peakV = spd;

        const fDrag = 0.5 * Cd * RHO_AR * A_FRONTAL * spd * spd;
        const dX = spd > 0 ? fDrag * vx / spd : 0;
        const dY = spd > 0 ? fDrag * vy / spd : 0;

        const dist = Math.sqrt(x * x + y * y);
        const pitch = (dist > RAMPA && spd > 0.3) ? Math.atan2(vy, vx) : rad;

        const ax = (thrust * Math.cos(pitch) - dX) / mTot;
        const ay = (thrust * Math.sin(pitch) - mTot * G - dY) / mTot;

        vx += ax * dt;
        vy += ay * dt;
        x += vx * dt;
        y += vy * dt;

        if (y > maxH) { maxH = y; apex = { x, y, t }; }

        if (s % 5 === 0) {
            pts.push({ x, y, vx, vy, t, spd, pitch, thrust, drag: fDrag, firing, mTot });
        }

        if (y <= 0 && s > 20) {
            pts.push({ x, y: 0, vx: 0, vy: 0, t, spd: 0, pitch, thrust: 0, drag: 0, firing: false, mTot });
            break;
        }
    }

    const land = pts[pts.length - 1] || { x: 0, y: 0, t: 0 };
    return {
        pts, range: land.x, maxH, apex, land,
        flightTime: land.t, peakV, psi: pGaugePSI, pGerada: presInfo.pGerada, angle
    };
}

// ==========================================
// 5. SKETCH P5.JS UNIFICADO (PLANO CARTESIANO & PAINEL INFERIOR)
// ==========================================
const sketchMain = (p) => {
    // Estado interno
    let preview = null;       // Dados da trajetória de preview
    let lastHash = '';        // Hash dos parâmetros (para cache)
    let launching = false;    // Animação em andamento?
    let animIdx = 0;          // Frame atual da animação
    let particles = [];       // Partículas de exaustão

    // Escala calibrada para foguetes reais com rolha de vinho (10-15m altura, ~25m alcance)
    const BOUNDS = { xMin: -5, xMax: 35, yMin: -2, yMax: 20 };

    function paramHash() {
        const s = window.appStateRef;
        return s ? `${s.vinegar}_${s.bicarb}_${s.bottleVol}_${s.angle}_${s.drag}` : '';
    }

    p.setup = () => {
        const c = document.getElementById('p5-container');
        const w = c ? c.clientWidth : 720;
        p.createCanvas(w, 510).parent('p5-container');
    };

    p.windowResized = () => {
        const c = document.getElementById('p5-container');
        if (c && c.clientWidth > 0) p.resizeCanvas(c.clientWidth, 510);
    };

    // --- DESENHO DO PLANO CARTESIANO ---
    function drawGrid(w, h, isDark) {
        const mL = 48, mR = 18, mT = 18, mB = 146;
        const pW = w - mL - mR, pH = h - mT - mB;

        const mapX = (m) => p.map(m, BOUNDS.xMin, BOUNDS.xMax, mL, mL + pW);
        const mapY = (m) => p.map(m, BOUNDS.yMin, BOUNDS.yMax, mT + pH, mT);

        // Fundo do gráfico
        p.fill(isDark ? p.color(12, 17, 30, 230) : p.color(245, 247, 250, 240));
        p.stroke(isDark ? p.color(30, 41, 59) : p.color(220, 228, 238));
        p.strokeWeight(1);
        p.rectMode(p.CORNER);
        p.rect(mL, mT, pW, pH, 8);

        // Solo (faixa verde em y ≤ 0)
        const py0 = mapY(0);
        if (py0 < mT + pH) {
            p.noStroke();
            p.fill(isDark ? p.color(16, 185, 129, 20) : p.color(16, 185, 129, 30));
            p.rect(mL, py0, pW, mT + pH - py0, 0, 0, 8, 8);
            p.stroke(isDark ? p.color(16, 185, 129, 140) : p.color(16, 185, 129, 180));
            p.strokeWeight(1.5);
            p.line(mL, py0, mL + pW, py0);
        }

        // Grade suave
        p.strokeWeight(0.5);
        p.stroke(isDark ? p.color(51, 65, 85, 50) : p.color(203, 213, 225, 100));
        // Linhas verticais (de 5 em 5 metros)
        for (let xG = 0; xG <= BOUNDS.xMax; xG += 5) {
            const px = mapX(xG);
            if (px >= mL && px <= mL + pW) p.line(px, mT, px, mT + pH);
        }
        for (let xG = -5; xG >= BOUNDS.xMin; xG -= 5) {
            const px = mapX(xG);
            if (px >= mL && px <= mL + pW) p.line(px, mT, px, mT + pH);
        }
        // Linhas horizontais (de 5 em 5 metros)
        for (let yG = 0; yG <= BOUNDS.yMax; yG += 5) {
            const py = mapY(yG);
            if (py >= mT && py <= mT + pH) p.line(mL, py, mL + pW, py);
        }

        // Eixos principais
        p.strokeWeight(1.8);
        // Eixo X
        if (py0 >= mT && py0 <= mT + pH) {
            p.stroke(isDark ? p.color(56, 189, 248, 160) : p.color(2, 132, 199, 170));
            p.line(mL, py0, mL + pW - 6, py0);
            p.fill(isDark ? p.color(56, 189, 248) : p.color(2, 132, 199));
            p.noStroke();
            p.triangle(mL + pW, py0, mL + pW - 7, py0 - 4, mL + pW - 7, py0 + 4);
        }
        // Eixo Y
        const px0 = mapX(0);
        if (px0 >= mL && px0 <= mL + pW) {
            p.stroke(isDark ? p.color(56, 189, 248, 160) : p.color(2, 132, 199, 170));
            p.line(px0, mT + pH, px0, mT + 6);
            p.fill(isDark ? p.color(56, 189, 248) : p.color(2, 132, 199));
            p.noStroke();
            p.triangle(px0, mT, px0 - 4, mT + 7, px0 + 4, mT + 7);
        }

        // Ticks numéricos
        p.textSize(9);
        p.fill(isDark ? p.color(148, 163, 184) : p.color(100, 116, 139));
        p.noStroke();
        p.textAlign(p.CENTER, p.TOP);
        for (let xG = 0; xG <= BOUNDS.xMax; xG += 5) {
            const px = mapX(xG);
            if (px > mL + 4 && px < mL + pW - 8) {
                const ty = py0 >= mT && py0 <= mT + pH ? py0 + 5 : mT + pH + 4;
                p.text(xG + 'm', px, ty);
            }
        }
        p.textAlign(p.RIGHT, p.CENTER);
        for (let yG = 5; yG <= BOUNDS.yMax; yG += 5) {
            const py = mapY(yG);
            if (py > mT + 5 && py < mT + pH - 5) {
                const tx = px0 >= mL && px0 <= mL + pW ? px0 - 5 : mL - 5;
                p.text(yG + 'm', tx, py);
            }
        }

        // Rótulo dos eixos
        p.textSize(10);
        p.fill(isDark ? p.color(203, 213, 225) : p.color(51, 65, 85));
        p.textAlign(p.CENTER, p.TOP);
        p.text('Distância X (metros)', mL + pW / 2, mT + pH + 20);
        p.push();
        p.translate(mL - 33, mT + pH / 2);
        p.rotate(-p.HALF_PI);
        p.textAlign(p.CENTER, p.CENTER);
        p.text('Altura Y (metros)', 0, 0);
        p.pop();

        // Origem
        if (px0 >= mL && px0 <= mL + pW && py0 >= mT && py0 <= mT + pH) {
            p.fill(isDark ? p.color(99, 102, 241) : p.color(79, 70, 229));
            p.noStroke();
            p.circle(px0, py0, 5);
        }

        return { mapX, mapY, mL, mR, mT, mB, pW, pH };
    }

    // --- PAINEL INFERIOR: TELEMETRIA & MINI-GRÁFICO ---
    function drawBottomDock(grid, preview, curPt, isDark) {
        const state = window.appStateRef;
        if (!state || !preview) return;

        const dX = grid.mL;
        const dY = grid.mT + grid.pH + 34;
        const dW = grid.pW;
        const dH = 100;

        // Container inferior integrado
        p.rectMode(p.CORNER);
        p.fill(isDark ? p.color(15, 23, 42, 240) : p.color(255, 255, 255, 245));
        p.stroke(isDark ? p.color(51, 65, 85) : p.color(210, 220, 235));
        p.strokeWeight(1);
        p.rect(dX, dY, dW, dH, 10);

        // Divisão em 3 colunas responsivas
        const col1W = Math.max(160, dW * 0.32);
        const col2W = Math.max(170, dW * 0.36);
        const col3W = dW - col1W - col2W;

        // Linhas divisórias verticais
        p.stroke(isDark ? p.color(51, 65, 85, 120) : p.color(226, 232, 240));
        p.strokeWeight(1);
        p.line(dX + col1W, dY + 8, dX + col1W, dY + dH - 8);
        if (col3W > 120) {
            p.line(dX + col1W + col2W, dY + 8, dX + col1W + col2W, dY + dH - 8);
        }

        // ==========================================
        // COLUNA 1: 📍 TRAJETÓRIA & PARÁBOLA
        // ==========================================
        p.noStroke();
        p.textAlign(p.LEFT, p.TOP);
        p.textSize(9);
        p.fill(isDark ? p.color(148, 163, 184) : p.color(100, 116, 139));
        p.text('📍 TRAJETÓRIA', dX + 12, dY + 9);

        let rowY = dY + 24;
        p.textSize(11);
        p.fill(isDark ? 0xFFF1F5F9 : 0xFF0F172A);
        p.text('Alcance:', dX + 12, rowY);
        p.fill(56, 189, 248);
        p.text(`${preview.range.toFixed(1)} m`, dX + 75, rowY);

        rowY += 18;
        p.fill(isDark ? 0xFFF1F5F9 : 0xFF0F172A);
        p.text('Alt. Máx:', dX + 12, rowY);
        p.fill(16, 185, 129);
        p.text(`${preview.maxH.toFixed(1)} m`, dX + 75, rowY);

        rowY += 18;
        p.fill(isDark ? 0xFFF1F5F9 : 0xFF0F172A);
        p.text('Ângulo:', dX + 12, rowY);
        p.fill(245, 158, 11);
        p.text(`${state.angle}°`, dX + 75, rowY);

        // ==========================================
        // COLUNA 2: ⚡ TELEMETRIA (ROLHA & DINÂMICA)
        // ==========================================
        const c2X = dX + col1W + 12;
        p.textSize(9);
        p.fill(isDark ? p.color(148, 163, 184) : p.color(100, 116, 139));
        p.text('⚡ TELEMETRIA & ROLHA', c2X, dY + 9);

        let r2Y = dY + 24;
        p.textSize(11);
        p.fill(isDark ? 0xFFF1F5F9 : 0xFF0F172A);
        p.text('Pressão Rolha:', c2X, r2Y);
        p.fill(168, 85, 247);
        p.text(`${preview.psi.toFixed(1)} PSI`, c2X + 90, r2Y);

        r2Y += 18;
        p.fill(isDark ? 0xFFF1F5F9 : 0xFF0F172A);
        p.text('Velocidade:', c2X, r2Y);
        p.fill(239, 68, 68);
        const curSpd = (curPt ? curPt.spd : preview.peakV) * 3.6;
        p.text(`${curSpd.toFixed(0)} km/h`, c2X + 90, r2Y);

        r2Y += 18;
        p.fill(isDark ? 0xFFF1F5F9 : 0xFF0F172A);
        p.text('Tempo / Fase:', c2X, r2Y);
        if (launching && curPt) {
            let fase = curPt.firing ? '🔥 Ejeção' : (curPt.y > 0.05 ? '🍃 Voo Livre' : '💥 Pouso');
            p.fill(curPt.firing ? 0xFF10B981 : 0xFF38BDF8);
            p.text(`${curPt.t.toFixed(2)}s (${fase})`, c2X + 90, r2Y);
        } else {
            p.fill(isDark ? p.color(148, 163, 184) : p.color(100, 116, 139));
            p.text(`${preview.flightTime.toFixed(2)}s (Pronto)`, c2X + 90, r2Y);
        }

        // ==========================================
        // COLUNA 3: 📊 MINI-GRÁFICO (PRESSÃO VS LIMITE ROLHA)
        // ==========================================
        if (col3W > 120) {
            const c3X = dX + col1W + col2W + 10;
            const c3W = col3W - 20;
            const c3Y = dY + 7;

            p.textSize(9);
            p.fill(isDark ? p.color(148, 163, 184) : p.color(100, 116, 139));
            p.text('📊 PRESSÃO VS LIMITE ROLHA', c3X, c3Y);

            // Área interna do mini-gráfico
            const plotX = c3X + 10;
            const plotY = c3Y + 18;
            const plotW = c3W - 15;
            const plotH = 60;

            // Caixa do mini plot
            p.fill(isDark ? p.color(9, 13, 22, 180) : p.color(240, 244, 250, 200));
            p.stroke(isDark ? p.color(30, 41, 59) : p.color(215, 225, 235));
            p.strokeWeight(0.8);
            p.rect(plotX, plotY, plotW, plotH, 4);

            const vMax = state.bottleVol * 0.8;
            const pPlotMax = 40; // Escala vertical de PSI

            // Linha do Limite da Rolha (~18.5 PSI)
            const corkY = p.map(P_CORK_MAX_PSI, 0, pPlotMax, plotY + plotH, plotY);
            if (corkY >= plotY && corkY <= plotY + plotH) {
                p.stroke(239, 68, 68, 180);
                p.strokeWeight(1);
                p.drawingContext.setLineDash([3, 2]);
                p.line(plotX, corkY, plotX + plotW, corkY);
                p.drawingContext.setLineDash([]);
                p.noStroke();
                p.fill(239, 68, 68);
                p.textSize(7);
                p.textAlign(p.RIGHT, p.BOTTOM);
                p.text('Limite Rolha (~18 PSI)', plotX + plotW - 2, corkY - 1);
            }

            // Curva da Pressão Química Gerada
            p.noFill();
            p.stroke(16, 185, 129, 220);
            p.strokeWeight(1.5);
            p.beginShape();
            for (let v = 0.1; v <= vMax; v += 0.05) {
                const pres = calcPressaoDisparo(v, state.bicarb, state.bottleVol);
                const px = p.map(v, 0, vMax, plotX, plotX + plotW);
                const py = p.map(pres.pGerada, 0, pPlotMax, plotY + plotH, plotY);
                p.vertex(px, Math.max(plotY, py));
            }
            p.endShape();

            // Ponto de operação atual
            const curPres = calcPressaoDisparo(state.vinegar, state.bicarb, state.bottleVol);
            const dotX = p.map(state.vinegar, 0, vMax, plotX, plotX + plotW);
            const dotY = p.map(curPres.pEfetiva, 0, pPlotMax, plotY + plotH, plotY);

            p.fill(56, 189, 248);
            p.stroke(255);
            p.strokeWeight(1.2);
            p.circle(dotX, dotY, 6);

            p.noStroke();
            p.fill(56, 189, 248);
            p.textSize(8);
            p.textAlign(p.CENTER, p.BOTTOM);
            p.text(`${curPres.pEfetiva.toFixed(0)} PSI`, dotX, Math.max(plotY + 8, dotY - 4));

            p.textSize(7);
            p.fill(isDark ? p.color(100, 116, 139) : p.color(148, 163, 184));
            p.textAlign(p.CENTER, p.TOP);
            p.text('Volume de Vinagre (L)', plotX + plotW / 2, plotY + plotH + 2);
        }
    }

    // --- DESENHAR FOGUETE ---
    function drawRocket(px, py, pitchRad, scale, firing) {
        p.push();
        p.translate(px, py);
        p.rotate(-pitchRad);
        const s = scale || 1;

        // Corpo da Garrafa PET
        p.stroke(255, 255, 255, 180);
        p.strokeWeight(1);
        p.fill(239, 68, 68);
        p.rectMode(p.CENTER);
        p.rect(0, 0, 20 * s, 9 * s, 3);

        // Coifa / Bico
        p.fill(245, 158, 11);
        p.noStroke();
        p.triangle(10 * s, -4.5 * s, 10 * s, 4.5 * s, 18 * s, 0);

        // Aletas
        p.fill(56, 189, 248);
        p.triangle(-10 * s, -4.5 * s, -16 * s, -8 * s, -5 * s, -4.5 * s);
        p.triangle(-10 * s, 4.5 * s, -16 * s, 8 * s, -5 * s, 4.5 * s);

        // Chama / Ejeção de vinagre
        if (firing) {
            p.fill(16, 185, 129, 210);
            p.ellipse(-16 * s, 0, 14 * s, 7 * s);
            p.fill(255, 200, 50, 160);
            p.ellipse(-12 * s, 0, 8 * s, 4 * s);
        }
        p.pop();
    }

    // ==========================================
    // LOOP PRINCIPAL DE DESENHO
    // ==========================================
    p.draw = () => {
        const state = window.appStateRef;
        if (!state) return;
        const isDark = state.darkMode;
        const w = p.width, h = p.height;

        p.background(isDark ? p.color(9, 13, 22) : p.color(248, 250, 252));

        // Recomputar preview se parâmetros mudaram
        const hash = paramHash();
        if (hash !== lastHash) {
            lastHash = hash;
            preview = computeTrajectory({
                vinegar: state.vinegar, bicarb: state.bicarb,
                bottleVol: state.bottleVol, angle: state.angle, drag: state.drag
            });
            if (launching) {
                launching = false;
                animIdx = 0;
                particles = [];
            }
        }

        // Sinal de lançamento
        if (window.launchSignal) {
            window.launchSignal = false;
            preview = computeTrajectory({
                vinegar: state.vinegar, bicarb: state.bicarb,
                bottleVol: state.bottleVol, angle: state.angle, drag: state.drag
            });
            launching = true;
            animIdx = 0;
            particles = [];
        }

        if (!preview) return;

        // --- PLANO CARTESIANO (TOPO) ---
        const grid = drawGrid(w, h, isDark);
        const pts = preview.pts;

        // --- PREVIEW: Trajetória completa (tracejada) ---
        if (pts.length > 1) {
            p.noFill();
            p.stroke(isDark ? p.color(56, 189, 248, 85) : p.color(2, 132, 199, 75));
            p.strokeWeight(2);
            p.drawingContext.setLineDash([6, 4]);
            p.beginShape();
            for (const pt of pts) {
                p.vertex(grid.mapX(pt.x), grid.mapY(pt.y));
            }
            p.endShape();
            p.drawingContext.setLineDash([]);

            // Marcador de ápice (preview)
            const ax = grid.mapX(preview.apex.x);
            const ay = grid.mapY(preview.apex.y);
            p.fill(245, 158, 11, launching ? 80 : 200);
            p.noStroke();
            p.circle(ax, ay, launching ? 5 : 8);

            if (!launching) {
                // Linhas pontilhadas do ápice aos eixos
                p.stroke(245, 158, 11, 60);
                p.strokeWeight(0.8);
                p.drawingContext.setLineDash([3, 3]);
                p.line(ax, ay, ax, grid.mapY(0));
                p.line(ax, ay, grid.mapX(0), ay);
                p.drawingContext.setLineDash([]);

                // Badge de coordenadas do ápice
                p.fill(isDark ? p.color(30, 41, 59, 220) : p.color(255, 255, 255, 230));
                p.stroke(245, 158, 11, 150);
                p.strokeWeight(1);
                p.rectMode(p.CENTER);
                const badgeW = 125;
                const badgeX = Math.min(ax, grid.mL + grid.pW - badgeW / 2 - 5);
                p.rect(badgeX, ay - 14, badgeW, 18, 5);
                p.fill(isDark ? p.color(251, 191, 36) : p.color(180, 83, 9));
                p.noStroke();
                p.textSize(10);
                p.textAlign(p.CENTER, p.CENTER);
                p.text(`Ápice: ${preview.apex.x.toFixed(1)}m, ${preview.apex.y.toFixed(1)}m`, badgeX, ay - 14);
            }

            // Marcador de pouso (preview)
            const lx = grid.mapX(preview.land.x);
            const ly = grid.mapY(preview.land.y);
            p.fill(239, 68, 68, launching ? 60 : 160);
            p.noStroke();
            p.circle(lx, ly, launching ? 4 : 7);

            if (!launching) {
                p.fill(isDark ? p.color(239, 68, 68) : p.color(185, 28, 28));
                p.textSize(9);
                p.textAlign(p.CENTER, p.BOTTOM);
                p.text(`${preview.range.toFixed(1)}m`, lx, ly - 6);
            }
        }

        let curPoint = null;

        // --- ANIMAÇÃO DO LANÇAMENTO ---
        if (launching && pts.length > 0) {
            const maxI = Math.min(animIdx, pts.length - 1);
            curPoint = pts[maxI];

            // Trajetória sólida até a posição atual
            p.noFill();
            p.stroke(isDark ? p.color(56, 189, 248) : p.color(2, 132, 199));
            p.strokeWeight(3);
            p.beginShape();
            for (let i = 0; i <= maxI; i++) {
                p.vertex(grid.mapX(pts[i].x), grid.mapY(pts[i].y));
            }
            p.endShape();

            const rx = grid.mapX(curPoint.x);
            const ry = grid.mapY(curPoint.y);

            // Partículas de exaustão
            if (curPoint.firing) {
                for (let k = 0; k < 3; k++) {
                    particles.push({
                        x: rx, y: ry,
                        vx: -Math.cos(curPoint.pitch) * (Math.random() * 3 + 1.5) + (Math.random() - 0.5),
                        vy: Math.sin(curPoint.pitch) * (Math.random() * 3 + 1.5) + (Math.random() - 0.5),
                        sz: Math.random() * 5 + 2, life: 1
                    });
                }
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const pt = particles[i];
                pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.04;
                if (pt.life <= 0) { particles.splice(i, 1); continue; }
                p.noStroke();
                p.fill(16, 185, 129, pt.life * 200);
                p.circle(pt.x, pt.y, pt.sz * pt.life);
            }

            // Desenhar foguete
            drawRocket(rx, ry, curPoint.pitch, 1, curPoint.firing);

            // Avançar animação
            animIdx += 3;
            if (animIdx >= pts.length) {
                launching = false;
                animIdx = pts.length - 1;
            }
        } else if (!launching) {
            // Foguete estático na posição de lançamento
            const startPt = pts.length > 0 ? pts[0] : { x: 0, y: 0 };
            const sx = grid.mapX(startPt.x);
            const sy = grid.mapY(startPt.y);
            const rad = state.angle * Math.PI / 180;
            drawRocket(sx, sy, rad, 1, false);
        }

        // --- PAINEL INFERIOR INTEGRADO (TELEMETRIA & MINI-GRÁFICO) ---
        drawBottomDock(grid, preview, curPoint, isDark);
    };
};

// ==========================================
// 6. INICIALIZAÇÃO
// ==========================================
new p5(sketchMain);
