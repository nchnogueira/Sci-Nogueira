/**
 * Sci-Nogueira: Origem da Vida e Estudo da Evolução
 * Scripts JavaScript: tema persistente, KaTeX, controladores Alpine.js,
 * sintetizador Web Audio API e três laboratórios virtuais em p5.js.
 */

// ==========================================================================
// 1. GERENCIAMENTO DE TEMA CLARO / ESCURO (PERSISTENTE)
// ==========================================================================
(function () {
  const THEME_KEY = 'bnc-origem-theme';

  window.getCurrentTheme = function () {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  };

  window.setTheme = function (theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    if (typeof window.renderLamarckHistoryGraph === 'function') {
      window.renderLamarckHistoryGraph();
    }
  };

  window.toggleTheme = function () {
    const next = window.getCurrentTheme() === 'dark' ? 'light' : 'dark';
    window.setTheme(next);
    return next;
  };
})();

function pageShell() {
  return {
    darkMode: document.documentElement.getAttribute('data-theme') === 'dark',
    mobileNavOpen: false,

    toggleDarkMode() {
      this.darkMode = !this.darkMode;
      window.setTheme(this.darkMode ? 'dark' : 'light');
    }
  };
}

// ==========================================================================
// 2. RENDERIZAÇÃO DE EQUAÇÕES CIENTÍFICAS (KaTeX)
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
        errorColor: '#b91c1c',
        strict: false
      });
    } catch (e) {
      console.warn('Aviso KaTeX:', e);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  renderEquations();
  setTimeout(renderEquations, 400);
  setTimeout(renderEquations, 1200);
});

window.addEventListener('load', () => {
  renderEquations();
});

// ==========================================================================
// 3. CONFIGURAÇÃO GLOBAL DA SIMULAÇÃO DE SELEÇÃO NATURAL
// ==========================================================================
window.SIM_CONFIG = {
  initialPopSize: 24,
  foodCount: 50,
  mutationRate: 20,
  simSpeed: 1,
  minSpeed: 0.8,
  maxSpeed: 7.5,
  creatureBaseRadius: 9,
  foodRadius: 4.5,
  isRunning: true,
  soundEnabled: false
};

window.SIM_STATS = {
  generation: 1,
  currentPop: 24,
  avgSpeed: 2.0,
  totalBirths: 0,
  currentDay: 1
};

// ==========================================================================
// 4. CONTROLADORES ALPINE.JS
// ==========================================================================
function simulationControls() {
  return {
    foodCount: window.SIM_CONFIG.foodCount,
    mutationRate: window.SIM_CONFIG.mutationRate,
    simSpeed: window.SIM_CONFIG.simSpeed,
    isRunning: window.SIM_CONFIG.isRunning,
    soundEnabled: window.SIM_CONFIG.soundEnabled,

    updateParams() {
      window.SIM_CONFIG.foodCount = Number(this.foodCount);
      window.SIM_CONFIG.mutationRate = Number(this.mutationRate);
      window.SIM_CONFIG.simSpeed = Number(this.simSpeed);
    },

    togglePlay() {
      this.isRunning = !this.isRunning;
      window.SIM_CONFIG.isRunning = this.isRunning;
      if (this.isRunning && window.audioSynth) {
        window.audioSynth.resume();
      }
    },

    toggleSound() {
      this.soundEnabled = !this.soundEnabled;
      window.SIM_CONFIG.soundEnabled = this.soundEnabled;
      if (this.soundEnabled && window.audioSynth) {
        window.audioSynth.resume();
        window.audioSynth.playSpawn();
      }
    },

    resetPopulation() {
      if (window.resetP5Sim) {
        window.resetP5Sim();
      }
    },

    scrollToSimulation() {
      const target = document.getElementById('simulador-container') || document.getElementById('p5-canvas-container');
      if (target) {
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        target.classList.add('is-highlighted');
        setTimeout(() => {
          target.classList.remove('is-highlighted');
        }, 1500);
      }
    },

    applyPreset(food, mutation, speed = null) {
      this.foodCount = food;
      this.mutationRate = mutation;
      if (speed !== null) this.simSpeed = speed;
      this.updateParams();
      if (!this.isRunning) {
        this.isRunning = true;
        window.SIM_CONFIG.isRunning = true;
      }
      if (window.audioSynth) {
        window.audioSynth.resume();
        window.audioSynth.playSpawn();
      }
      this.scrollToSimulation();
    },

    triggerCataclysmPhase1() {
      this.foodCount = 250;
      this.mutationRate = 60;
      this.simSpeed = 1.5;
      this.updateParams();
      if (!this.isRunning) {
        this.isRunning = true;
        window.SIM_CONFIG.isRunning = true;
      }
      if (window.audioSynth) {
        window.audioSynth.resume();
        window.audioSynth.playSpawn();
      }
      this.scrollToSimulation();
    },

    triggerCataclysmPhase2() {
      this.foodCount = 2;
      this.mutationRate = 5;
      this.simSpeed = 1.0;
      this.updateParams();
      if (!this.isRunning) {
        this.isRunning = true;
        window.SIM_CONFIG.isRunning = true;
      }
      if (window.audioSynth) {
        window.audioSynth.resume();
        window.audioSynth.playDeath();
      }
      this.scrollToSimulation();
    }
  };
}

function lamarckControls() {
  return {
    stretchRate: 20,
    inheritanceRate: 100,
    atrophyRate: 10,
    weismannActive: false,

    updateParams() {
      if (window.updateLamarckParams) {
        window.updateLamarckParams(this.stretchRate, this.inheritanceRate, this.atrophyRate);
      }
    },

    triggerWeismannTest() {
      this.weismannActive = true;
      if (window.applyWeismannTest) {
        window.applyWeismannTest();
      }
      setTimeout(() => {
        this.weismannActive = false;
      }, 4500);
    },

    resetSim() {
      if (window.resetLamarckSim) {
        window.resetLamarckSim();
      }
    }
  };
}

function derivaControls() {
  return {
    popSize: 150,

    triggerBottleneck() {
      if (window.triggerBottleneck) window.triggerBottleneck();
    },

    triggerFounder() {
      if (window.triggerFounder) window.triggerFounder();
    },

    setPopulationSize(size) {
      this.popSize = size;
      if (window.setDerivaPopCap) window.setDerivaPopCap(size);
    },

    resetSim() {
      if (window.resetDerivaSim) window.resetDerivaSim();
    }
  };
}

function quizModule() {
  return {
    activeSubTab: 'quiz',
    score: 0,

    questions: [
      {
        id: 1,
        topic: 'Origem da vida e atmosfera primitiva',
        prompt: 'De acordo com o modelo de evolução química formulado por Oparin e Haldane e apoiado pelo experimento de Miller e Urey, a síntese abiótica de moléculas orgânicas na Terra primitiva só foi possível porque:',
        options: [
          'Havia grande abundância de gás oxigênio livre (O₂), que acelerava reações de oxidação celular.',
          'A atmosfera era redutora e anóxica (sem O₂ livre), permitindo que descargas elétricas e radiação UV gerassem compostos estáveis sem degradação oxidativa imediata.',
          'As primeiras células fotossintetizantes já produziam matéria orgânica em larga escala na crosta terrestre.',
          'As temperaturas do planeta eram gélidas, impedindo qualquer evaporação das águas oceânicas.'
        ],
        correctAnswer: 1,
        answered: false,
        selectedAnswer: null,
        isCorrect: false,
        feedback: 'O oxigênio livre (O₂) é um gás altamente reativo e oxidante. Na atmosfera primitiva, sua ausência permitiu a estabilidade e o acúmulo de moléculas orgânicas prebióticas em solução aquosa.'
      },
      {
        id: 2,
        topic: 'Biogênese e abiogênese (Pasteur)',
        prompt: 'Qual foi a inovação experimental decisiva do frasco com pescoço de cisne criado por Louis Pasteur para refutar a teoria da geração espontânea (abiogênese)?',
        options: [
          'O frasco era hermeticamente lacrado a vácuo, provando que microrganismos não sobrevivem sem ar ambiente.',
          'Ele adicionou substâncias químicas tóxicas ao caldo de carne para demonstrar a inviabilidade de novos seres.',
          'O tubo sinuoso permitia a entrada e saída de ar (preservando o suposto princípio vital), mas sua curvatura retinha poeira e micróbios por gravidade, mantendo o caldo estéril até o gargalo ser quebrado ou inclinado.',
          'O experimento provou que o calor gerava novas formas de vida microscópicas a partir da matéria inanimada.'
        ],
        correctAnswer: 2,
        answered: false,
        selectedAnswer: null,
        isCorrect: false,
        feedback: 'Pasteur demonstrou que o contato do ar com o meio de cultura não bastava para produzir proliferação microbiana, desde que esporos e partículas suspensas permanecessem retidos na curvatura do gargalo.'
      },
      {
        id: 3,
        topic: 'Evidências da evolução: deriva continental',
        prompt: 'A ocorrência de fósseis idênticos do pequeno réptil aquático de água doce Mesosaurus, restritos a formações sedimentares permianas do Sul do Brasil e do Sudoeste Africano, constitui evidência biogeográfica de que:',
        options: [
          'O Mesosaurus possuía adaptações morfológicas para nadar milhares de quilômetros em mar aberto salgado até colonizar outro continente.',
          'Os continentes sul-americano e africano estiveram unidos no passado geológico em um supercontinente (Gondwana/Pangeia), separando-se depois pela tectônica de placas.',
          'As duas populações surgiram independentemente em cada lado do oceano por coincidência genética.',
          'Fósseis de animais marinhos são facilmente transportados pelo vento entre diferentes hemisférios.'
        ],
        correctAnswer: 1,
        answered: false,
        selectedAnswer: null,
        isCorrect: false,
        feedback: 'Mesosaurus apresentava anatomia compatível com ambientes aquáticos continentais de água doce, sem capacidade de cruzar um oceano aberto. Sua ocorrência fóssil idêntica nos dois continentes apoia a antiga continuidade de Gondwana.'
      },
      {
        id: 4,
        topic: 'Mecanismos evolutivos: projeção da língua do camaleão',
        prompt: 'Analise duas explicações para o comprimento e a velocidade da língua retrátil do camaleão:\n\nHipótese I: Ao longo das gerações, os camaleões precisaram esticar a língua para alcançar insetos velozes; o uso contínuo fortaleceu o órgão e os filhotes herdaram línguas maiores.\n\nHipótese II: Em populações ancestrais já existia variação genética no comprimento da língua; indivíduos com línguas mais ágeis capturavam mais presas, sobreviviam e geravam mais descendentes férteis.\n\nAssinale a correlação correta:',
        options: [
          'A Hipótese I é darwinista e a Hipótese II é lamarckista.',
          'Ambas as hipóteses representam o neodarwinismo contemporâneo.',
          'A Hipótese I baseia-se nas leis de Lamarck (uso e desuso e herança de caracteres adquiridos), enquanto a Hipótese II baseia-se na seleção natural de Darwin e Wallace.',
          'A Hipótese II é criacionista e nega a existência de seleção natural.'
        ],
        correctAnswer: 2,
        answered: false,
        selectedAnswer: null,
        isCorrect: false,
        feedback: 'A Hipótese I atribui a mudança fenotípica ao esforço individual e à herança de caracteres adquiridos (modelo lamarckiano). A Hipótese II parte da variação hereditária prévia e do sucesso reprodutivo diferencial sob pressão seletiva (modelo de Darwin e Wallace).'
      },
      {
        id: 5,
        topic: 'Origem da complexidade celular: endossimbiose',
        prompt: 'A Teoria da Endossimbiose Sequencial, proposta por Lynn Margulis, reformulou a biologia evolutiva ao explicar a origem de mitocôndrias e cloroplastos. Qual conjunto de evidências moleculares e citológicas apoia a ancestralidade bacteriana dessas organelas em células eucarióticas?',
        options: [
          'Presença de DNA próprio circular, ribossomos do tipo 70S (semelhantes aos de bactérias) e divisão independente por fissão binária.',
          'Presença de membrana única e ausência de qualquer material genético dentro das organelas.',
          'Incapacidade total de produzir proteínas próprias sem o auxílio do retículo endoplasmático do hospedeiro.',
          'Origem idêntica à do complexo de Golgi e dos lisossomos por invaginações simples da carioteca.'
        ],
        correctAnswer: 0,
        answered: false,
        selectedAnswer: null,
        isCorrect: false,
        feedback: 'Mitocôndrias e cloroplastos apresentam genoma circular próprio, ribossomos 70S, dupla membrana e divisão autônoma por fissão binária, dados compatíveis com sua origem a partir de linhagens bacterianas endossimbióticas.'
      }
    ],

    flashcards: [
      {
        category: 'História da ciência',
        term: 'Biogênese (Pasteur e Redi)',
        definition: 'Princípio biológico segundo o qual todo organismo vivo origina-se de outro ser vivo preexistente por meio da reprodução, refutando a geração espontânea.',
        flipped: false
      },
      {
        category: 'Evidência paleontológica',
        term: 'Fóssil e deriva continental',
        definition: 'Restos ou vestígios de organismos preservados em camadas sedimentares que registram transições anatômicas ao longo do tempo geológico e antigas ligações entre continentes.',
        flipped: false
      },
      {
        category: 'Mecanismo evolutivo',
        term: 'Seleção natural (Darwin e Wallace)',
        definition: 'Processo no qual indivíduos que portam variações hereditárias mais favoráveis ao ambiente sobrevivem e deixam proporcionalmente mais descendentes férteis.',
        flipped: false
      },
      {
        category: 'Lamarckismo e genética',
        term: 'Uso e desuso vs. Weismann',
        definition: 'Proposta histórica de Lamarck de que o uso contínuo desenvolve um órgão e o desuso o atrofia. O teste de Weismann mostrou que alterações somáticas não alteram o DNA dos gametas.',
        flipped: false
      },
      {
        category: 'Evolução celular',
        term: 'Endossimbiose (Lynn Margulis)',
        definition: 'Teoria que explica a origem de mitocôndrias e cloroplastos a partir de bactérias englobadas e mantidas em associação simbiótica estável por células hospedeiras ancestrais.',
        flipped: false
      },
      {
        category: 'Anatomia comparada',
        term: 'Homologia vs. analogia',
        definition: 'Homologia: mesma origem embrionária e ancestralidade comum (asa de morcego e braço humano). Analogia: mesma função por convergência adaptativa, sem parentesco próximo (asa de ave e asa de inseto).',
        flipped: false
      },
      {
        category: 'Adaptações ecológicas',
        term: 'Aposematismo e mimetismo',
        definition: 'Aposematismo: coloração de advertência que sinaliza toxicidade a predadores. Mimetismo: semelhança evolutiva em que uma espécie reproduz o padrão visual de outra espécie perigosa ou impalatável.',
        flipped: false
      },
      {
        category: 'Filogenia molecular',
        term: 'Três domínios (Carl Woese)',
        definition: 'Classificação filogenética baseada no RNA ribossômico que organiza os seres vivos em Bacteria, Archaea e Eukarya, indicando um ancestral comum universal (LUCA).',
        flipped: false
      }
    ],

    answerQuestion(question, optionIdx) {
      if (question.answered) return;
      question.answered = true;
      question.selectedAnswer = optionIdx;
      question.isCorrect = (optionIdx === question.correctAnswer);
      if (question.isCorrect) {
        this.score += 20;
      }
    },

    answeredCount() {
      return this.questions.filter(q => q.answered).length;
    },

    resetQuiz() {
      this.score = 0;
      this.questions.forEach(q => {
        q.answered = false;
        q.selectedAnswer = null;
        q.isCorrect = false;
      });
    }
  };
}

// ==========================================================================
// 5. SIMULADOR 1: SELEÇÃO NATURAL (P5.JS & WEB AUDIO API)
// ==========================================================================
(function () {
  let creatures = [];
  let foods = [];
  let mitosisEffects = [];
  let deathEffects = [];
  let canvasW, canvasH;
  let extinctionTimer = 0;
  let dayFrameCount = 0;
  let currentDay = 1;
  const framesPerDay = 500;

  class SoundSynthesizer {
    constructor() {
      this.ctx = null;
      this.lastSpawnTime = 0;
      this.lastEatTime = 0;
      this.lastBirthTime = 0;
      this.lastDeathTime = 0;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
    }

    resume() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playSpawn() {
      if (!window.SIM_CONFIG.soundEnabled) return;
      this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const now = performance.now();
      if (now - this.lastSpawnTime < 80) return;
      this.lastSpawnTime = now;

      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(540, t);
        osc.frequency.exponentialRampToValueAtTime(260, t + 0.08);
        gain.gain.setValueAtTime(0.045, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.085);
      } catch (e) {}
    }

    playEat() {
      if (!window.SIM_CONFIG.soundEnabled) return;
      this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const now = performance.now();
      if (now - this.lastEatTime < 60) return;
      this.lastEatTime = now;

      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(580, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.05);
        gain.gain.setValueAtTime(0.035, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.055);
      } catch (e) {}
    }

    playBirth() {
      if (!window.SIM_CONFIG.soundEnabled) return;
      this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const now = performance.now();
      if (now - this.lastBirthTime < 130) return;
      this.lastBirthTime = now;

      try {
        const t = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + idx * 0.055);
          gain.gain.setValueAtTime(0.04, t + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.055 + 0.16);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t + idx * 0.055);
          osc.stop(t + idx * 0.055 + 0.17);
        });
      } catch (e) {}
    }

    playDeath() {
      if (!window.SIM_CONFIG.soundEnabled) return;
      this.init();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const now = performance.now();
      if (now - this.lastDeathTime < 75) return;
      this.lastDeathTime = now;

      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(65, t + 0.20);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, t);
        filter.frequency.exponentialRampToValueAtTime(110, t + 0.20);
        gain.gain.setValueAtTime(0.065, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.22);
      } catch (e) {}
    }
  }

  const soundSynth = new SoundSynthesizer();
  window.audioSynth = soundSynth;

  const enableAudioOnInteraction = () => {
    soundSynth.resume();
    window.removeEventListener('click', enableAudioOnInteraction);
    window.removeEventListener('keydown', enableAudioOnInteraction);
  };
  window.addEventListener('click', enableAudioOnInteraction);
  window.addEventListener('keydown', enableAudioOnInteraction);

  function spawnMitosisEffect(px, py, cx, cy) {
    let mx = (px + cx) / 2;
    let my = (py + cy) / 2;
    let particles = [];
    for (let i = 0; i < 8; i++) {
      let a = Math.random() * Math.PI * 2;
      let spd = Math.random() * 2.2 + 0.8;
      particles.push({
        x: mx,
        y: my,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: Math.random() * 2.5 + 1.5,
        alpha: 255
      });
    }
    mitosisEffects.push({
      x: mx,
      y: my,
      radius: 8,
      maxRadius: 36,
      alpha: 255,
      particles: particles
    });
  }

  function spawnDeathEffect(x, y, radius, speed) {
    let particles = [];
    let normSpeed = (speed - window.SIM_CONFIG.minSpeed) / (window.SIM_CONFIG.maxSpeed - window.SIM_CONFIG.minSpeed);
    normSpeed = Math.max(0, Math.min(1, normSpeed));
    let r = Math.floor(normSpeed * 220 + 40);
    let g = Math.floor((1 - normSpeed) * 90 + 40);
    let b = Math.floor((1 - normSpeed) * 200 + 40);

    for (let i = 0; i < 9; i++) {
      let a = Math.random() * Math.PI * 2;
      let spd = Math.random() * 2.0 + 0.6;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.75,
        size: Math.random() * 3.2 + 1.5,
        alpha: 240,
        r: r,
        g: g,
        b: b
      });
    }
    deathEffects.push({
      x: x,
      y: y,
      radius: radius,
      maxRadius: radius * 2.8,
      alpha: 230,
      r: r,
      g: g,
      b: b,
      particles: particles
    });
  }

  class Food {
    constructor(x, y) {
      this.x = x !== undefined ? x : Math.random() * (canvasW - 40) + 20;
      this.y = y !== undefined ? y : Math.random() * (canvasH - 40) + 20;
      this.eaten = false;
      this.spawnProgress = 0;
      this.rippleProgress = 0;
      this.baseRadius = window.SIM_CONFIG.foodRadius;
    }

    update(dt = 1) {
      if (this.spawnProgress < 1) {
        this.spawnProgress = Math.min(1, this.spawnProgress + 0.08 * dt);
      }
      if (this.rippleProgress < 1) {
        this.rippleProgress = Math.min(1, this.rippleProgress + 0.05 * dt);
      }
    }

    draw(p) {
      if (this.eaten) return;

      if (this.rippleProgress < 1) {
        let rRadius = this.baseRadius + this.rippleProgress * 18;
        let alpha = (1 - this.rippleProgress) * 140;
        p.noFill();
        p.stroke(74, 222, 154, alpha);
        p.strokeWeight(1.5);
        p.circle(this.x, this.y, rRadius * 2);
      }

      let scale = Math.sin(this.spawnProgress * Math.PI * 0.5);
      if (this.spawnProgress < 1) {
        scale *= (1 + 0.35 * (1 - this.spawnProgress));
      }
      let r = this.baseRadius * scale;

      p.noStroke();
      p.fill(74, 222, 154, 52);
      p.circle(this.x, this.y, (r + 2.5) * 2);

      p.fill(52, 199, 134);
      p.circle(this.x, this.y, r * 2);

      p.fill(220, 252, 236, 210);
      p.circle(this.x - r * 0.3, this.y - r * 0.3, r * 0.65);
    }
  }

  class Creature {
    constructor(x, y, speed, colorGene, generation = 1) {
      this.x = x !== undefined ? x : Math.random() * (canvasW - 40) + 20;
      this.y = y !== undefined ? y : Math.random() * (canvasH - 40) + 20;
      this.speed = Math.max(window.SIM_CONFIG.minSpeed, Math.min(window.SIM_CONFIG.maxSpeed, speed || (1.5 + Math.random() * 1.5)));

      if (colorGene === undefined) {
        let normSpeed = (this.speed - window.SIM_CONFIG.minSpeed) / (window.SIM_CONFIG.maxSpeed - window.SIM_CONFIG.minSpeed);
        normSpeed = Math.max(0, Math.min(1, normSpeed));
        this.colorGene = {
          r: Math.floor(normSpeed * 220 + 45),
          g: Math.floor((1 - normSpeed) * 100 + 40),
          b: Math.floor((1 - normSpeed) * 195 + 45)
        };
      } else {
        this.colorGene = { r: colorGene.r, g: colorGene.g, b: colorGene.b };
      }

      this.energy = 360;
      this.maxEnergy = 560;
      this.alive = true;
      this.radius = window.SIM_CONFIG.creatureBaseRadius;
      this.generation = generation;

      this.storedFood = 0;
      this.maxStoredFood = 4;
      this.totalDigested = 0;
      this.digestionTimer = 0;
      this.eatPulse = 0;

      this.readyToMate = false;
      this.matingCooldown = 0;

      this.angle = Math.random() * Math.PI * 2;
      this.changeDirectionTimer = Math.floor(Math.random() * 30);
    }

    update(dt = 1) {
      if (!this.alive) return;

      let metabolicCost = (0.18 + 0.035 * (this.speed * this.speed)) * dt;
      this.energy -= metabolicCost;

      if (this.energy <= 0) {
        this.alive = false;
        return;
      }

      if (this.storedFood > 0) {
        let isEmergency = (this.energy < 120);
        this.digestionTimer += dt;
        if (isEmergency || (this.digestionTimer >= 30 && this.energy < 440)) {
          this.storedFood--;
          this.energy = Math.min(this.maxEnergy, this.energy + 140);
          this.totalDigested++;
          this.digestionTimer = 0;
        }
      }

      if (this.eatPulse > 0) this.eatPulse = Math.max(0, this.eatPulse - 0.08 * dt);
      if (this.matingCooldown > 0) this.matingCooldown -= dt;

      if (this.energy > 460 && this.totalDigested >= 2 && this.matingCooldown <= 0 && creatures.length < 65) {
        this.readyToMate = true;
      } else {
        this.readyToMate = false;
      }

      let closestFood = null;
      let closestMate = null;
      let sensorRadius = 90 + this.speed * 16;

      if (this.readyToMate) {
        let minDistance = sensorRadius;
        for (let c of creatures) {
          if (c !== this && c.readyToMate && c.alive) {
            let d = Math.hypot(c.x - this.x, c.y - this.y);
            if (d < minDistance) {
              minDistance = d;
              closestMate = c;
            }
          }
        }
      } else {
        let needsFood = (this.storedFood < this.maxStoredFood) || (this.energy < 220);
        if (needsFood) {
          let minDistance = sensorRadius;
          for (let f of foods) {
            if (!f.eaten) {
              let d = Math.hypot(f.x - this.x, f.y - this.y);
              if (d < minDistance) {
                minDistance = d;
                closestFood = f;
              }
            }
          }
        }
      }

      if (closestMate) {
        let targetAngle = Math.atan2(closestMate.y - this.y, closestMate.x - this.x);
        let diff = targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.angle += diff * (0.18 * Math.min(1.5, dt));

        let d = Math.hypot(closestMate.x - this.x, closestMate.y - this.y);
        if (d < this.radius + closestMate.radius && creatures.length < 65) {
          this.energy -= 200;
          closestMate.energy -= 200;
          this.totalDigested = 0;
          closestMate.totalDigested = 0;
          this.readyToMate = false;
          closestMate.readyToMate = false;
          this.matingCooldown = 150;
          closestMate.matingCooldown = 150;

          let inheritedSpeed = Math.random() > 0.5 ? this.speed : closestMate.speed;
          let mutFactor = 1 + ((Math.random() - 0.5) * 2 * (window.SIM_CONFIG.mutationRate / 100));
          let childSpeed = inheritedSpeed * mutFactor;
          let childColor = Math.random() > 0.5 ? this.colorGene : closestMate.colorGene;

          let child = new Creature(
            (this.x + closestMate.x) / 2,
            (this.y + closestMate.y) / 2,
            childSpeed,
            childColor,
            Math.max(this.generation, closestMate.generation) + 1
          );
          child.energy = 400;
          child.eatPulse = 1.3;
          this.eatPulse = 1.3;
          closestMate.eatPulse = 1.3;

          creatures.push(child);
          soundSynth.playBirth();
          spawnMitosisEffect(this.x, this.y, child.x, child.y);

          window.SIM_STATS.totalBirths++;
          if (child.generation > window.SIM_STATS.generation) {
            window.SIM_STATS.generation = child.generation;
          }
        }
      } else if (closestFood) {
        let targetAngle = Math.atan2(closestFood.y - this.y, closestFood.x - this.x);
        let diff = targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.angle += diff * (0.18 * Math.min(1.5, dt));
      } else {
        this.changeDirectionTimer -= dt;
        if (this.changeDirectionTimer <= 0) {
          this.angle += (Math.random() - 0.5) * 1.4;
          this.changeDirectionTimer = 20 + Math.floor(Math.random() * 40);
        }
      }

      this.x += Math.cos(this.angle) * this.speed * dt;
      this.y += Math.sin(this.angle) * this.speed * dt;

      if (this.x < this.radius) { this.x = this.radius; this.angle = Math.PI - this.angle; }
      if (this.x > canvasW - this.radius) { this.x = canvasW - this.radius; this.angle = Math.PI - this.angle; }
      if (this.y < this.radius) { this.y = this.radius; this.angle = -this.angle; }
      if (this.y > canvasH - this.radius) { this.y = canvasH - this.radius; this.angle = -this.angle; }

      for (let f of foods) {
        if (!f.eaten) {
          let d = Math.hypot(f.x - this.x, f.y - this.y);
          if (d < this.radius + f.baseRadius) {
            f.eaten = true;
            this.eatPulse = 1.0;
            soundSynth.playEat();
            this.energy = Math.min(this.maxEnergy, this.energy + 45);
            if (this.storedFood < this.maxStoredFood) {
              this.storedFood++;
            } else {
              this.energy = Math.min(this.maxEnergy, this.energy + 100);
              this.totalDigested++;
            }
            break;
          }
        }
      }
    }

    draw(p) {
      if (!this.alive) return;

      p.push();
      p.translate(this.x, this.y);

      let r = this.colorGene.r;
      let g = this.colorGene.g;
      let b = this.colorGene.b;

      let alpha = 240;
      if (this.energy < 80) {
        alpha = (p.frameCount % 10 < 5) ? 140 : 255;
      }

      let currentRadius = this.radius * (1 + this.eatPulse * 0.22);

      if (this.readyToMate) {
        p.stroke(217, 164, 103, 190 + Math.sin(p.frameCount * 0.2) * 40);
        p.strokeWeight(2.5);
      } else {
        p.stroke(245, 244, 240, alpha * 0.8);
        p.strokeWeight(1.5);
      }

      p.fill(r, g, b, alpha);
      p.circle(0, 0, currentRadius * 2);

      p.rotate(this.angle);

      if (this.storedFood > 0) {
        const blobAngles = [-Math.PI * 0.72, -Math.PI * 0.88, Math.PI * 0.88, Math.PI * 0.72];
        for (let i = 0; i < this.storedFood && i < 4; i++) {
          let a = blobAngles[i];
          let bx = Math.cos(a) * (currentRadius + 3.5);
          let by = Math.sin(a) * (currentRadius + 3.5);

          p.stroke(255, 255, 255, 220);
          p.strokeWeight(1);
          p.fill(52, 199, 134);
          p.circle(bx, by, 5.5);

          p.noStroke();
          p.fill(220, 252, 236);
          p.circle(bx - 0.8, by - 0.8, 1.8);
        }
      }

      p.fill(255);
      p.noStroke();
      p.circle(3, -3.2, 4.2);
      p.circle(3, 3.2, 4.2);

      p.fill(18, 22, 20);
      p.circle(4.6, -3.2, 2.2);
      p.circle(4.6, 3.2, 2.2);

      if (this.energy < 80) {
        p.fill(147, 197, 253, 220);
        p.noStroke();
        p.circle(-2, -currentRadius - 3.5, 3.5);
      }

      if (this.readyToMate) {
        p.fill(217, 164, 103, 220);
        p.noStroke();
        p.circle(-2, -currentRadius - 5, 4);
      }

      p.pop();
    }
  }

  function spawnFoodItem(playSound = true) {
    let f = new Food();
    foods.push(f);
    if (playSound) {
      soundSynth.playSpawn();
    }
  }

  window.resetP5Sim = function () {
    soundSynth.resume();
    window.SIM_STATS.generation = 1;
    window.SIM_STATS.totalBirths = 0;
    extinctionTimer = 0;
    dayFrameCount = 0;
    currentDay = 1;
    mitosisEffects = [];
    deathEffects = [];

    creatures = [];
    for (let i = 0; i < window.SIM_CONFIG.initialPopSize; i++) {
      creatures.push(new Creature());
    }

    foods = [];
    let initialFoodCount = Math.max(2, Math.floor(window.SIM_CONFIG.foodCount * 0.7));
    for (let i = 0; i < initialFoodCount; i++) {
      spawnFoodItem(false);
    }

    updateHUD();
  };

  function updateHUD() {
    const statGen = document.getElementById('stat-gen');
    const statPop = document.getElementById('stat-pop');
    const statSpd = document.getElementById('stat-speed');
    const statTimer = document.getElementById('stat-timer');

    let activePop = creatures.length;
    let avgSpd = activePop > 0 ? (creatures.reduce((acc, cr) => acc + cr.speed, 0) / activePop).toFixed(2) : '0.00';
    let activeFoods = foods.filter(f => !f.eaten).length;

    window.SIM_STATS.currentPop = activePop;
    window.SIM_STATS.avgSpeed = avgSpd;
    window.SIM_STATS.currentDay = currentDay;

    if (statGen) statGen.innerText = window.SIM_STATS.generation;
    if (statPop) statPop.innerText = activePop;
    if (statSpd) statSpd.innerText = avgSpd;

    if (statTimer) {
      if (activePop > 0) {
        statTimer.innerText = `${activeFoods} alimentos | ${activePop} vivos | Dia ${currentDay}`;
      } else {
        statTimer.innerText = 'População extinta';
      }
    }

    let bins = [0, 0, 0, 0, 0];
    for (let cr of creatures) {
      if (cr.speed < 1.8) bins[0]++;
      else if (cr.speed < 2.8) bins[1]++;
      else if (cr.speed < 3.8) bins[2]++;
      else if (cr.speed < 4.8) bins[3]++;
      else bins[4]++;
    }

    for (let b = 0; b < 5; b++) {
      let countEl = document.getElementById('hist-count-' + b);
      let barEl = document.getElementById('hist-bar-' + b);
      if (countEl) countEl.innerText = bins[b];
      if (barEl) {
        let pct = activePop > 0 ? Math.round((bins[b] / activePop) * 100) : 0;
        barEl.style.height = pct + '%';
      }
    }

    const monFoods = document.getElementById('mon-foods');
    const monPop = document.getElementById('mon-pop');
    const monFoodBar = document.getElementById('mon-food-bar');
    const monPopBar = document.getElementById('mon-pop-bar');
    const monBirths = document.getElementById('mon-births');
    const monDay = document.getElementById('mon-day');
    const ecoStatusText = document.getElementById('eco-status-text');

    if (monFoods) monFoods.innerText = activeFoods;
    if (monPop) monPop.innerText = activePop;
    if (monBirths) monBirths.innerText = window.SIM_STATS.totalBirths;
    if (monDay) monDay.innerText = 'Dia ' + currentDay;

    let maxFoodCap = Math.max(10, Math.floor(window.SIM_CONFIG.foodCount * 1.35));
    if (monFoodBar) monFoodBar.style.width = Math.min(100, Math.round((activeFoods / maxFoodCap) * 100)) + '%';
    if (monPopBar) monPopBar.style.width = Math.min(100, Math.round((activePop / 70) * 100)) + '%';

    if (ecoStatusText) {
      if (activePop === 0) {
        ecoStatusText.innerText = 'Extinção ecológica';
        ecoStatusText.className = 'hud-status is-danger';
      } else if (activeFoods < 10) {
        ecoStatusText.innerText = 'Escassez severa';
        ecoStatusText.className = 'hud-status is-danger';
      } else if (activeFoods > 80) {
        ecoStatusText.innerText = 'Superabundância';
        ecoStatusText.className = 'hud-status is-good';
      } else {
        ecoStatusText.innerText = 'Equilíbrio ativo';
        ecoStatusText.className = 'hud-status is-balanced';
      }
    }
  }

  const sketch = function (p) {
    p.setup = function () {
      const container = document.getElementById('p5-canvas-container');
      canvasW = container && container.clientWidth > 50 ? container.clientWidth : (window.innerWidth < 800 ? window.innerWidth - 32 : 800);
      canvasH = window.innerWidth < 640 ? 300 : 420;
      let canvas = p.createCanvas(canvasW, canvasH);
      canvas.parent('p5-canvas-container');
      p.frameRate(60);
      window.resetP5Sim();
    };

    p.windowResized = function () {
      const container = document.getElementById('p5-canvas-container');
      if (container && container.clientWidth > 50) {
        const targetW = container.clientWidth;
        const targetH = window.innerWidth < 640 ? 300 : 420;
        if (targetW !== canvasW || targetH !== canvasH) {
          canvasW = targetW;
          canvasH = targetH;
          p.resizeCanvas(canvasW, canvasH);
        }
      }
    };

    p.draw = function () {
      // Fundo basalto escuro mineral
      p.background(20, 25, 23);

      // Grade sutil
      p.stroke(236, 239, 233, 12);
      p.strokeWeight(1);
      for (let x = 0; x < canvasW; x += 32) p.line(x, 0, x, canvasH);
      for (let y = 0; y < canvasH; y += 32) p.line(0, y, canvasW, y);

      if (window.SIM_CONFIG.isRunning) {
        let speed = window.SIM_CONFIG.simSpeed;

        if (speed < 1) {
          let dt = speed;
          dayFrameCount += dt;

          let simFoodChance = (0.005 + (window.SIM_CONFIG.foodCount / 250) * 0.16) * dt;
          let currentActiveFoods = foods.filter(f => !f.eaten).length;
          let maxAllowedFoods = Math.max(1, Math.floor(window.SIM_CONFIG.foodCount * 1.35));

          if (Math.random() < simFoodChance && currentActiveFoods < maxAllowedFoods) {
            spawnFoodItem(true);
          }

          for (let f of foods) f.update(dt);

          for (let i = creatures.length - 1; i >= 0; i--) {
            let cr = creatures[i];
            cr.update(dt);
            if (!cr.alive) {
              spawnDeathEffect(cr.x, cr.y, cr.radius, cr.speed);
              soundSynth.playDeath();
              creatures.splice(i, 1);
            }
          }
        } else {
          let steps = Math.floor(speed);
          for (let s = 0; s < steps; s++) {
            dayFrameCount += 1;

            let simFoodChance = 0.005 + (window.SIM_CONFIG.foodCount / 250) * 0.16;
            let currentActiveFoods = foods.filter(f => !f.eaten).length;
            let maxAllowedFoods = Math.max(1, Math.floor(window.SIM_CONFIG.foodCount * 1.35));

            if (Math.random() < simFoodChance && currentActiveFoods < maxAllowedFoods) {
              spawnFoodItem(true);
            }

            for (let f of foods) f.update(1);

            for (let i = creatures.length - 1; i >= 0; i--) {
              let cr = creatures[i];
              cr.update(1);
              if (!cr.alive) {
                spawnDeathEffect(cr.x, cr.y, cr.radius, cr.speed);
                soundSynth.playDeath();
                creatures.splice(i, 1);
              }
            }
          }
        }

        if (dayFrameCount >= framesPerDay) {
          dayFrameCount = 0;
          currentDay++;
        }

        if (foods.length > 300) {
          foods = foods.filter(f => !f.eaten);
        }

        if (creatures.length === 0) {
          extinctionTimer++;
          if (extinctionTimer > 180) {
            for (let i = 0; i < 6; i++) {
              creatures.push(new Creature());
            }
            extinctionTimer = 0;
          }
        } else {
          extinctionTimer = 0;
        }
      }

      for (let f of foods) {
        f.draw(p);
      }

      for (let i = mitosisEffects.length - 1; i >= 0; i--) {
        let m = mitosisEffects[i];
        m.radius += 1.8;
        m.alpha = Math.max(0, m.alpha - 10);

        p.noFill();
        p.stroke(74, 222, 154, m.alpha);
        p.strokeWeight(2);
        p.circle(m.x, m.y, m.radius * 2);

        for (let pt of m.particles) {
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.alpha = Math.max(0, pt.alpha - 8);
          p.noStroke();
          p.fill(220, 252, 236, pt.alpha);
          p.circle(pt.x, pt.y, pt.size);
        }

        if (m.alpha <= 0) {
          mitosisEffects.splice(i, 1);
        }
      }

      for (let i = deathEffects.length - 1; i >= 0; i--) {
        let d = deathEffects[i];
        d.radius += 1.4;
        d.alpha = Math.max(0, d.alpha - 8);

        p.noFill();
        p.stroke(d.r, d.g, d.b, d.alpha * 0.85);
        p.strokeWeight(1.5);
        p.circle(d.x, d.y, d.radius * 2);

        if (d.alpha > 90) {
          let s = 3.5;
          p.stroke(248, 113, 113, d.alpha * 0.8);
          p.strokeWeight(1.2);
          p.line(d.x - s, d.y - s, d.x + s, d.y + s);
          p.line(d.x - s, d.y + s, d.x + s, d.y - s);
        }

        for (let pt of d.particles) {
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.alpha = Math.max(0, pt.alpha - 7);
          p.noStroke();
          p.fill(pt.r, pt.g, pt.b, pt.alpha);
          p.circle(pt.x, pt.y, pt.size);
        }

        if (d.alpha <= 0) {
          deathEffects.splice(i, 1);
        }
      }

      for (let cr of creatures) {
        cr.draw(p);
      }

      // Relógio circular do dia
      p.push();
      let clockX = canvasW - 52;
      let clockY = 48;
      let clockR = 22;

      p.fill(24, 29, 26, 225);
      p.stroke(236, 239, 233, 38);
      p.strokeWeight(1.2);
      p.circle(clockX, clockY, clockR * 2);

      let fractionRemaining = Math.max(0, 1 - (dayFrameCount / framesPerDay));
      if (fractionRemaining > 0.01) {
        p.noStroke();
        p.fill(74, 222, 154, 220);
        let endAngle = -p.HALF_PI + fractionRemaining * p.TWO_PI;
        p.arc(clockX, clockY, (clockR - 3) * 2, (clockR - 3) * 2, -p.HALF_PI, endAngle, p.PIE);
      }

      p.fill(20, 25, 23);
      p.noStroke();
      p.circle(clockX, clockY, 12);

      p.fill(217, 164, 103);
      p.circle(clockX, clockY, 4.5);

      p.fill(236, 239, 233);
      p.textAlign(p.CENTER, p.TOP);
      p.textSize(10);
      p.textStyle(p.NORMAL);
      p.text('Dia ' + currentDay, clockX, clockY + clockR + 5);
      p.pop();

      if (creatures.length === 0) {
        p.push();
        let boxW = Math.min(440, canvasW - 32);
        p.fill(17, 20, 18, 220);
        p.stroke(220, 90, 90, 180);
        p.strokeWeight(1.2);
        p.rect(canvasW / 2 - boxW / 2, canvasH / 2 - 42, boxW, 84, 12);

        p.noStroke();
        p.fill(248, 130, 130);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(14);
        p.textStyle(p.BOLD);
        p.text('Extinção ecológica', canvasW / 2, canvasH / 2 - 14);

        p.fill(220, 225, 220);
        p.textSize(12);
        p.textStyle(p.NORMAL);
        p.text('População esgotada pela escassez. Aguardando novos migrantes.', canvasW / 2, canvasH / 2 + 12);
        p.pop();
      }

      if (p.frameCount % 10 === 0) {
        updateHUD();
      }
    };
  };

  window.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('p5-canvas-container');
    if (container && typeof p5 !== 'undefined') {
      new p5(sketch);
    }
  });
})();

// ==========================================================================
// 6. SIMULADOR 2: HIPÓTESE DE LAMARCK (HERBÍVOROS E WEISMANN)
// ==========================================================================
(function () {
  let p5Instance = null;
  let canvasW = 800, canvasH = 420;

  let stretchRate = 20;
  let inheritanceRate = 100;
  let atrophyRate = 10;

  let generation = 1;
  let creatures = [];
  let trees = [];
  let leafParticles = [];
  let weismannAlertTimer = 0;
  let weismannCutEffects = [];
  let historyPoints = [{ gen: 1, avg: 35.0 }];
  const BASE_NECK = 35;
  const MAX_POPULATION = 10;

  window.updateLamarckParams = function (s, i, a) {
    stretchRate = Number(s);
    inheritanceRate = Number(i);
    atrophyRate = Number(a);
  };

  window.applyWeismannTest = function () {
    weismannAlertTimer = 180;
    for (let c of creatures) {
      weismannCutEffects.push({
        x: c.x,
        y: c.y - c.neckLength - 24,
        timer: 45
      });
      c.neckLength = BASE_NECK;
      c.clipped = true;
    }
    updateTelemetry();
    renderHistoryGraph();
  };

  window.resetLamarckSim = function () {
    generation = 1;
    historyPoints = [{ gen: 1, avg: BASE_NECK }];
    initEcosystem();
    updateTelemetry();
    renderHistoryGraph();
  };

  window.initLamarckSim = function () {
    if (!p5Instance) {
      const container = document.getElementById('p5-lamarck-canvas-container');
      if (container && typeof p5 !== 'undefined') {
        p5Instance = new p5(lamarckSketch, container);
      }
    } else {
      const container = document.getElementById('p5-lamarck-canvas-container');
      if (container && container.clientWidth > 50 && p5Instance.resizeCanvas) {
        canvasW = Math.max(320, Math.min(1000, container.clientWidth));
        p5Instance.resizeCanvas(canvasW, 420);
      }
    }
  };

  class SavannaTree {
    constructor(x) {
      this.x = x;
      this.groundY = 380;
      this.foliage = [
        { level: 'low', y: this.groundY - 55, leaves: 4, maxLeaves: 4, regenTimer: 0, regenInterval: 480 },
        { level: 'mid', y: this.groundY - 110, leaves: 3, maxLeaves: 3, regenTimer: 0, regenInterval: 320 },
        { level: 'high', y: this.groundY - 175, leaves: 5, maxLeaves: 5, regenTimer: 0, regenInterval: 180 }
      ];
    }

    update() {
      for (let f of this.foliage) {
        if (f.leaves < f.maxLeaves) {
          f.regenTimer++;
          if (f.regenTimer >= f.regenInterval) {
            f.leaves++;
            f.regenTimer = 0;
          }
        }
      }
    }

    draw(p) {
      p.push();
      p.stroke(102, 62, 30);
      p.strokeWeight(12);
      p.noFill();
      p.bezier(this.x, this.groundY, this.x - 10, this.groundY - 70, this.x + 15, this.groundY - 120, this.x, this.groundY - 170);

      p.strokeWeight(7);
      p.line(this.x + 3, this.groundY - 95, this.x - 30, this.groundY - 112);

      p.strokeWeight(5);
      p.line(this.x - 4, this.groundY - 45, this.x + 25, this.groundY - 55);

      p.noStroke();

      for (let f of this.foliage) {
        let layerX = (f.level === 'low') ? this.x + 25 : (f.level === 'mid') ? this.x - 30 : this.x;
        let radius = (f.level === 'high') ? 42 : (f.level === 'mid') ? 28 : 22;

        if (f.level === 'high') {
          p.fill(217, 164, 103, 35);
          p.circle(layerX, f.y, radius * 2.2);
        }

        p.fill(f.level === 'high' ? p.color(45, 138, 102, 220) : p.color(26, 94, 68, 220));
        p.ellipse(layerX, f.y, radius * 2, radius * 1.3);

        for (let i = 0; i < f.leaves; i++) {
          let angle = (p.TWO_PI / f.maxLeaves) * i;
          let lx = layerX + Math.cos(angle) * (radius * 0.55);
          let ly = f.y + Math.sin(angle) * (radius * 0.35);

          p.fill(f.level === 'high' ? p.color(230, 189, 106) : p.color(92, 198, 146));
          p.circle(lx, ly, 7);
          p.fill(255, 255, 255, 140);
          p.circle(lx - 1.5, ly - 1.5, 2.5);
        }
      }
      p.pop();
    }
  }

  class Giraffoid {
    constructor(x, neckLength, gen) {
      this.x = x;
      this.groundY = 380;
      this.y = this.groundY;
      this.baseNeck = BASE_NECK;
      this.neckLength = Math.max(BASE_NECK, neckLength || BASE_NECK);
      this.generation = gen || 1;
      this.facing = Math.random() > 0.5 ? 1 : -1;
      this.speed = (0.7 + Math.random() * 0.5) * this.facing;
      this.state = 'roam';
      this.targetTree = null;
      this.targetLayer = null;
      this.stateTimer = 0;
      this.walkCycle = Math.random() * 10;
      this.leavesEaten = 0;
      this.sweatParticles = [];
      this.shake = 0;
      this.clipped = false;
    }

    update(trees, p) {
      this.walkCycle += 0.12;

      for (let i = this.sweatParticles.length - 1; i >= 0; i--) {
        let sp = this.sweatParticles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.15;
        sp.alpha -= 5;
        if (sp.alpha <= 0) {
          this.sweatParticles.splice(i, 1);
        }
      }

      if (this.state === 'roam') {
        this.shake = 0;
        this.x += this.speed;

        if (this.x < 50) {
          this.x = 50;
          this.facing = 1;
          this.speed = Math.abs(this.speed);
        } else if (this.x > canvasW - 50) {
          this.x = canvasW - 50;
          this.facing = -1;
          this.speed = -Math.abs(this.speed);
        }

        for (let t of trees) {
          if (Math.abs(this.x - t.x) < 45) {
            let low = t.foliage.find(f => f.level === 'low');
            let mid = t.foliage.find(f => f.level === 'mid');
            let high = t.foliage.find(f => f.level === 'high');

            if (low && low.leaves > 0) {
              this.targetTree = t;
              this.targetLayer = low;
              this.state = 'eating';
              this.stateTimer = 60;
              break;
            } else if (high && high.leaves > 0) {
              this.targetTree = t;
              this.targetLayer = high;
              this.state = 'stretching';
              this.stateTimer = 0;
              break;
            } else if (mid && mid.leaves > 0) {
              this.targetTree = t;
              this.targetLayer = mid;
              this.state = (this.neckLength >= 60) ? 'eating' : 'stretching';
              this.stateTimer = 0;
              break;
            }
          }
        }

        if (atrophyRate > 0 && this.neckLength > this.baseNeck) {
          this.neckLength = Math.max(this.baseNeck, this.neckLength - (atrophyRate / 100) * 0.025);
        }
      } else if (this.state === 'stretching') {
        this.shake = Math.sin(p.frameCount * 0.8) * 2;
        let headX = this.x + (14 * this.facing);
        let headY = (this.groundY - 25) - this.neckLength;

        if (p.frameCount % 5 === 0) {
          this.sweatParticles.push({
            x: headX + (Math.random() * 8 - 4),
            y: headY - 5,
            vx: (Math.random() * 2 - 1) * 1.5,
            vy: -Math.random() * 2 - 1,
            alpha: 220,
            size: 3 + Math.random() * 2
          });
        }

        if (stretchRate > 0) {
          this.neckLength += (stretchRate / 100) * 0.28;
        }

        let targetY = this.targetLayer ? this.targetLayer.y : (this.groundY - 170);
        if (headY <= targetY + 10) {
          this.state = 'eating';
          this.stateTimer = 75;
          this.shake = 0;
        }

        this.stateTimer++;
        if (this.stateTimer > 240) {
          this.state = 'roam';
        }
      } else if (this.state === 'eating') {
        this.stateTimer--;
        let headX = this.x + (14 * this.facing);
        let headY = (this.groundY - 25) - this.neckLength;

        if (this.stateTimer % 15 === 0 && this.targetLayer && this.targetLayer.leaves > 0) {
          this.targetLayer.leaves--;
          this.leavesEaten++;

          for (let k = 0; k < 4; k++) {
            leafParticles.push({
              x: headX + Math.random() * 10 - 5,
              y: headY + Math.random() * 10 - 5,
              vx: (Math.random() * 2 - 1),
              vy: Math.random() * 1.5 + 0.5,
              alpha: 255,
              color: (this.targetLayer.level === 'high') ? '#e6bd6a' : '#5cc692'
            });
          }
        }

        if (this.stateTimer <= 0) {
          if (this.leavesEaten >= 3) {
            this.state = 'reproducing';
            this.stateTimer = 60;
          } else {
            this.state = 'roam';
          }
        }
      } else if (this.state === 'reproducing') {
        this.stateTimer--;
        if (this.stateTimer <= 0) {
          this.reproduce();
          this.leavesEaten = 0;
          this.state = 'roam';
        }
      }
    }

    reproduce() {
      let acquired = Math.max(0, this.neckLength - this.baseNeck);
      let inheritedAcquired = acquired * (inheritanceRate / 100);
      let babyNeck = this.baseNeck + inheritedAcquired;

      let babyX = Math.max(70, Math.min(canvasW - 70, this.x + (Math.random() * 60 - 30)));
      let baby = new Giraffoid(babyX, babyNeck, this.generation + 1);

      creatures.push(baby);
      if (baby.generation > generation) {
        generation = baby.generation;
      }

      if (creatures.length > MAX_POPULATION) {
        creatures.shift();
      }

      let avg = calculateAvgNeck();
      historyPoints.push({ gen: generation, avg: avg });
      if (historyPoints.length > 25) {
        historyPoints.shift();
      }

      updateTelemetry();
      renderHistoryGraph();
    }

    draw(p) {
      p.push();
      let shoulderX = this.x + (10 * this.facing) + this.shake;
      let shoulderY = this.groundY - 26;
      let headX = shoulderX + (8 * this.facing);
      let headY = shoulderY - this.neckLength;

      p.stroke(143, 93, 40);
      p.strokeWeight(4);
      let legSwing1 = Math.sin(this.walkCycle) * 7;
      let legSwing2 = -legSwing1;

      p.line(this.x - 14, this.groundY - 14, this.x - 14 + legSwing1, this.groundY);
      p.line(this.x - 8, this.groundY - 14, this.x - 8 + legSwing2, this.groundY);
      p.line(this.x + 8, this.groundY - 14, this.x + 8 + legSwing2, this.groundY);
      p.line(this.x + 14, this.groundY - 14, this.x + 14 + legSwing1, this.groundY);

      p.stroke(30, 34, 32);
      p.strokeWeight(5);
      p.point(this.x - 14 + legSwing1, this.groundY);
      p.point(this.x - 8 + legSwing2, this.groundY);
      p.point(this.x + 8 + legSwing2, this.groundY);
      p.point(this.x + 14 + legSwing1, this.groundY);

      p.stroke(184, 130, 72);
      p.strokeWeight(2.5);
      let tailWiggle = Math.sin(this.walkCycle * 1.5) * 6;
      p.line(this.x - 20 * this.facing, this.groundY - 22, this.x - 28 * this.facing, this.groundY - 16 + tailWiggle);
      p.stroke(102, 62, 30);
      p.strokeWeight(4);
      p.point(this.x - 28 * this.facing, this.groundY - 16 + tailWiggle);

      p.noStroke();
      p.fill(217, 164, 103);
      p.ellipse(this.x, this.groundY - 22, 42, 25);

      p.fill(143, 93, 40, 200);
      p.ellipse(this.x - 6, this.groundY - 24, 8, 7);
      p.ellipse(this.x + 6, this.groundY - 20, 7, 6);
      p.ellipse(this.x - 12, this.groundY - 20, 6, 5);

      let segments = Math.max(3, Math.round(this.neckLength / 14));
      p.stroke(143, 93, 40);
      p.strokeWeight(7);
      p.strokeCap(p.ROUND);
      p.line(shoulderX, shoulderY, headX, headY);

      p.stroke(230, 189, 106);
      p.strokeWeight(5);
      for (let s = 1; s < segments; s++) {
        let t = s / segments;
        let vx = p.lerp(shoulderX, headX, t);
        let vy = p.lerp(shoulderY, headY, t);
        p.point(vx, vy);
      }

      p.stroke(102, 62, 30);
      p.strokeWeight(2);
      for (let s = 0; s <= segments; s++) {
        let t = s / segments;
        let vx = p.lerp(shoulderX, headX, t) - (4 * this.facing);
        let vy = p.lerp(shoulderY, headY, t);
        p.line(vx, vy, vx - (3 * this.facing), vy - 2);
      }

      p.noStroke();
      p.fill(217, 164, 103);
      p.ellipse(headX, headY, 16, 12);

      p.fill(184, 130, 72);
      p.ellipse(headX + (7 * this.facing), headY + 2, 8, 7);

      p.fill(20, 24, 22);
      p.circle(headX + (3 * this.facing), headY - 2, 3);
      p.fill(255);
      p.circle(headX + (3.5 * this.facing), headY - 2.5, 1.2);

      p.stroke(102, 62, 30);
      p.strokeWeight(1.8);
      p.line(headX, headY - 5, headX - (2 * this.facing), headY - 11);
      p.fill(69, 40, 18);
      p.noStroke();
      p.circle(headX - (2 * this.facing), headY - 11, 2.5);

      if (this.state === 'reproducing') {
        p.fill(245, 224, 168);
        p.textSize(11);
        p.textAlign(p.CENTER, p.BOTTOM);
        p.text('Novo filhote', headX, headY - 16);
      }

      for (let sp of this.sweatParticles) {
        p.fill(147, 197, 253, sp.alpha);
        p.noStroke();
        p.circle(sp.x, sp.y, sp.size);
      }

      p.pop();
    }
  }

  function initEcosystem() {
    creatures = [];
    trees = [];
    leafParticles = [];
    weismannCutEffects = [];

    let currentW = canvasW || 800;

    trees.push(new SavannaTree(currentW * 0.15));
    trees.push(new SavannaTree(currentW * 0.38));
    trees.push(new SavannaTree(currentW * 0.65));
    trees.push(new SavannaTree(currentW * 0.88));

    for (let i = 0; i < 7; i++) {
      let startX = 60 + Math.random() * (currentW - 120);
      creatures.push(new Giraffoid(startX, BASE_NECK, 1));
    }
  }

  function calculateAvgNeck() {
    if (creatures.length === 0) return BASE_NECK;
    let sum = creatures.reduce((acc, c) => acc + c.neckLength, 0);
    return parseFloat((sum / creatures.length).toFixed(1));
  }

  function updateTelemetry() {
    const elGen = document.getElementById('lamarck-stat-gen');
    const elPop = document.getElementById('lamarck-stat-pop');
    const elNeck = document.getElementById('lamarck-stat-neck');
    const elStatus = document.getElementById('lamarck-stat-status');

    if (elGen) elGen.textContent = generation;
    if (elPop) elPop.textContent = creatures.length;
    let avg = calculateAvgNeck();
    if (elNeck) elNeck.textContent = avg + ' px';

    if (elStatus) {
      if (weismannAlertTimer > 0) {
        elStatus.textContent = 'Amputação de Weismann aplicada';
        elStatus.className = 'hud-status is-danger';
      } else if (inheritanceRate === 100) {
        elStatus.textContent = 'Lamarckismo pleno (herança 100%)';
        elStatus.className = 'hud-status is-fossil';
      } else if (inheritanceRate === 0) {
        elStatus.textContent = 'Genética mendeliana (herança 0%)';
        elStatus.className = 'hud-status is-good';
      } else {
        elStatus.textContent = `Herança parcial (${inheritanceRate}%)`;
        elStatus.className = 'hud-status is-balanced';
      }
    }
  }

  function renderHistoryGraph() {
    const canvas = document.getElementById('lamarck-history-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.clientWidth || 300;
    const h = canvas.clientHeight || 88;
    canvas.width = w;
    canvas.height = h;

    const isDark = window.getCurrentTheme() === 'dark';
    const gridCol = isDark ? 'rgba(236, 239, 233, 0.12)' : 'rgba(24, 28, 26, 0.10)';
    const textCol = isDark ? '#b4bdb7' : '#434b46';
    const lineCol = isDark ? '#d9a467' : '#8f5d28';
    const fillTop = isDark ? 'rgba(217, 164, 103, 0.24)' : 'rgba(143, 93, 40, 0.18)';
    const fillBot = isDark ? 'rgba(217, 164, 103, 0.0)' : 'rgba(143, 93, 40, 0.0)';

    ctx.clearRect(0, 0, w, h);

    if (historyPoints.length < 2) {
      ctx.fillStyle = textCol;
      ctx.font = '11px "IBM Plex Sans", sans-serif';
      ctx.fillText('Aguardando reprodução para traçar a curva histórica.', 14, h / 2 + 4);
      return;
    }

    let minVal = BASE_NECK - 5;
    let maxVal = Math.max(80, ...historyPoints.map(p => p.avg)) + 10;

    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.25); ctx.lineTo(w, h * 0.25);
    ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5);
    ctx.moveTo(0, h * 0.75); ctx.lineTo(w, h * 0.75);
    ctx.stroke();

    let pts = historyPoints.map((pt, idx) => {
      let px = (idx / (historyPoints.length - 1)) * (w - 24) + 12;
      let py = h - ((pt.avg - minVal) / (maxVal - minVal)) * (h - 20) - 10;
      return { x: px, y: py, avg: pt.avg };
    });

    let grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, fillBot);

    ctx.beginPath();
    ctx.moveTo(pts[0].x, h);
    for (let pt of pts) ctx.lineTo(pt.x, pt.y);
    ctx.lineTo(pts[pts.length - 1].x, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();

    let lastPt = pts[pts.length - 1];
    ctx.fillStyle = lineCol;
    ctx.beginPath();
    ctx.arc(lastPt.x, lastPt.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#181d1a' : '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = lineCol;
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText(lastPt.avg + ' px', Math.min(w - 52, lastPt.x - 16), Math.max(14, lastPt.y - 8));
  }

  window.renderLamarckHistoryGraph = renderHistoryGraph;

  const lamarckSketch = (p) => {
    p.setup = () => {
      const container = document.getElementById('p5-lamarck-canvas-container');
      canvasW = Math.max(320, Math.min(1000, container && container.clientWidth > 50 ? container.clientWidth : 800));
      canvasH = 420;
      const canvas = p.createCanvas(canvasW, canvasH);
      canvas.parent('p5-lamarck-canvas-container');
      initEcosystem();
      updateTelemetry();
      setTimeout(renderHistoryGraph, 300);
    };

    p.windowResized = () => {
      const container = document.getElementById('p5-lamarck-canvas-container');
      if (container && container.clientWidth > 50) {
        canvasW = Math.max(320, Math.min(1000, container.clientWidth));
        p.resizeCanvas(canvasW, canvasH);
        initEcosystem();
      }
    };

    p.draw = () => {
      // Céu sóbrio de savana ao entardecer em tons minerais
      p.push();
      for (let y = 0; y < canvasH; y += 4) {
        let inter = p.map(y, 0, canvasH, 0, 1);
        let skyCol = p.lerpColor(p.color(31, 41, 46), p.color(120, 82, 48), inter);
        p.stroke(skyCol);
        p.strokeWeight(4);
        p.line(0, y, canvasW, y);
      }

      p.noStroke();
      p.fill(230, 189, 106, 70);
      p.circle(canvasW * 0.5, 340, 148);
      p.fill(245, 224, 168, 165);
      p.circle(canvasW * 0.5, 340, 92);

      p.fill(58, 40, 26, 210);
      p.beginShape();
      p.vertex(0, 360);
      p.bezierVertex(canvasW * 0.25, 336, canvasW * 0.4, 350, canvasW * 0.55, 332);
      p.bezierVertex(canvasW * 0.7, 345, canvasW * 0.85, 336, canvasW, 360);
      p.vertex(canvasW, canvasH);
      p.vertex(0, canvasH);
      p.endShape(p.CLOSE);

      p.fill(92, 60, 34);
      p.rect(0, 380, canvasW, canvasH - 380);
      p.fill(58, 38, 22);
      p.rect(0, 400, canvasW, canvasH - 400);

      p.stroke(168, 120, 68);
      p.strokeWeight(1.5);
      for (let gx = 10; gx < canvasW; gx += 16) {
        p.line(gx, 380, gx - 3, 372);
        p.line(gx + 4, 380, gx + 6, 370);
      }
      p.pop();

      for (let tree of trees) {
        tree.update();
        tree.draw(p);
      }

      p.push();
      for (let i = leafParticles.length - 1; i >= 0; i--) {
        let lp = leafParticles[i];
        lp.x += lp.vx;
        lp.y += lp.vy;
        lp.alpha -= 6;
        p.noStroke();
        p.fill(lp.color + Math.floor(lp.alpha).toString(16).padStart(2, '0'));
        p.rect(lp.x, lp.y, 4, 4);
        if (lp.alpha <= 0) {
          leafParticles.splice(i, 1);
        }
      }
      p.pop();

      for (let c of creatures) {
        c.update(trees, p);
        c.draw(p);
      }

      if (weismannAlertTimer > 0) {
        weismannAlertTimer--;
        p.push();
        let bW = Math.min(430, canvasW - 24);
        p.fill(17, 20, 18, 215);
        p.rect(canvasW / 2 - bW / 2, 18, bW, 48, 10);
        p.stroke(220, 90, 90);
        p.strokeWeight(1.5);
        p.noFill();
        p.rect(canvasW / 2 - bW / 2, 18, bW, 48, 10);

        p.noStroke();
        p.fill(248, 180, 180);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(12);
        p.textStyle(p.BOLD);
        p.text('Experimento de Weismann: amputação somática', canvasW / 2, 34);
        p.textSize(10);
        p.textStyle(p.NORMAL);
        p.fill(228, 232, 226);
        p.text('Pescoços reduzidos. Observe se a próxima geração herda o corte.', canvasW / 2, 51);
        p.pop();
      }

      for (let i = weismannCutEffects.length - 1; i >= 0; i--) {
        let cut = weismannCutEffects[i];
        cut.timer--;
        let alpha = p.map(cut.timer, 0, 45, 0, 255);
        p.push();
        p.stroke(239, 100, 100, alpha);
        p.strokeWeight(2);
        p.line(cut.x - 10, cut.y, cut.x + 10, cut.y);
        p.line(cut.x - 5, cut.y - 5, cut.x + 5, cut.y + 5);
        p.pop();
        if (cut.timer <= 0) {
          weismannCutEffects.splice(i, 1);
        }
      }

      if (p.frameCount % 20 === 0) {
        updateTelemetry();
      }
    };
  };
})();

// ==========================================================================
// 7. SIMULADOR 3: DERIVA GENÉTICA (EFEITO GARGALO E FUNDADOR)
// ==========================================================================
(function () {
  let p5Instance = null;
  let canvasW = 800, canvasH = 420;
  let bugs = [];
  let alleleA = 0;
  let alleleB = 0;
  let histA = [];
  let histB = [];
  let genCount = 1;
  let simTimer = 0;
  let maxPop = 150;
  let activeBanner = null;
  let shockwave = null;
  let founderZone = null;
  let statusMessage = 'População inicial em equilíbrio genético (50% A, 50% B).';

  window.setDerivaPopCap = function (size) {
    maxPop = Math.max(20, Math.min(250, size));
    if (bugs.length > maxPop) {
      bugs = bugs.slice(0, maxPop);
    }
    activeBanner = {
      text: `Capacidade populacional ajustada para N = ${maxPop}`,
      timer: 120,
      color: 'rgba(24, 29, 26, 0.94)',
      border: 'rgba(217, 164, 103, 0.85)'
    };
    statusMessage = `População ajustada para N = ${maxPop}. Em populações menores, a deriva atua com maior intensidade e maior chance de fixação.`;
  };

  window.triggerBottleneck = function () {
    if (bugs.length === 0) return;
    let beforeCount = bugs.length;
    let keep = Math.max(6, Math.floor(bugs.length * 0.1));
    bugs.sort(() => Math.random() - 0.5);
    bugs = bugs.slice(0, keep);

    shockwave = {
      x: canvasW / 2,
      y: (canvasH + 90) / 2,
      r: 10,
      maxR: Math.max(canvasW, canvasH) * 0.8,
      alpha: 240,
      active: true
    };

    for (let b of bugs) {
      b.survivorFlash = 90;
    }

    activeBanner = {
      text: `Efeito gargalo: ${beforeCount - keep} indivíduos eliminados; restaram ${keep} ao acaso.`,
      timer: 200,
      color: 'rgba(130, 38, 38, 0.94)',
      border: 'rgba(248, 130, 130, 0.8)'
    };
    statusMessage = `Efeito gargalo: apenas ${keep} indivíduos sobreviveram por amostragem aleatória. A recuperação populacional amplifica a composição dos sobreviventes.`;
  };

  window.triggerFounder = function () {
    if (bugs.length === 0) return;
    let keep = Math.max(6, Math.floor(bugs.length * 0.08));
    bugs.sort(() => Math.random() - 0.5);
    bugs = bugs.slice(0, keep);

    let islandX = canvasW * 0.72;
    let islandY = canvasH * 0.55;
    founderZone = {
      x: islandX,
      y: islandY,
      r: 75,
      active: true,
      timer: 180
    };

    for (let b of bugs) {
      b.x = islandX + (Math.random() - 0.5) * 65;
      b.y = islandY + (Math.random() - 0.5) * 65;
      b.vx = (Math.random() - 0.5) * 1.5;
      b.vy = (Math.random() - 0.5) * 1.5;
      b.survivorFlash = 90;
    }

    activeBanner = {
      text: `Efeito fundador: ${keep} pioneiros colonizaram um habitat isolado.`,
      timer: 200,
      color: 'rgba(21, 105, 78, 0.94)',
      border: 'rgba(74, 222, 154, 0.8)'
    };
    statusMessage = `Efeito fundador: nova colônia iniciada por ${keep} pioneiros. As frequências alélicas futuras derivam apenas dessa amostra inicial.`;
  };

  window.resetDerivaSim = function () {
    bugs = [];
    histA = [];
    histB = [];
    genCount = 1;
    simTimer = 0;
    shockwave = null;
    founderZone = null;
    activeBanner = {
      text: 'População restaurada com 50% do alelo A (azul) e 50% do alelo B (terracota).',
      timer: 150,
      color: 'rgba(24, 29, 26, 0.94)',
      border: 'rgba(74, 222, 154, 0.75)'
    };
    statusMessage = 'População em equilíbrio inicial (50% A, 50% B). Observe as oscilações estocásticas ao longo das gerações.';

    let w = canvasW > 50 ? canvasW : 800;
    let h = canvasH > 50 ? canvasH : 420;
    for (let i = 0; i < maxPop; i++) {
      bugs.push(new Bug(Math.random() < 0.5 ? 'A' : 'B', w, h));
    }
  };

  class Bug {
    constructor(type, w, h) {
      this.type = type;
      let safeW = w && w > 50 ? w : 800;
      let safeH = h && h > 50 ? h : 420;
      this.x = 25 + Math.random() * (safeW - 50);
      this.y = 105 + Math.random() * (safeH - 130);
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2;
      this.size = 9 + Math.random() * 3;
      this.wiggle = Math.random() * Math.PI * 2;
      this.survivorFlash = 0;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.wiggle += 0.15;

      let limitW = canvasW > 50 ? canvasW : 800;
      let limitH = canvasH > 50 ? canvasH : 420;

      if (this.x < 14) { this.x = 14; this.vx = Math.abs(this.vx); }
      if (this.x > limitW - 14) { this.x = limitW - 14; this.vx = -Math.abs(this.vx); }
      if (this.y < 95) { this.y = 95; this.vy = Math.abs(this.vy); }
      if (this.y > limitH - 14) { this.y = limitH - 14; this.vy = -Math.abs(this.vy); }

      if (Math.random() < 0.04) {
        this.vx += (Math.random() - 0.5) * 0.6;
        this.vy += (Math.random() - 0.5) * 0.6;
        let limit = 2.0;
        this.vx = Math.max(-limit, Math.min(limit, this.vx));
        this.vy = Math.max(-limit, Math.min(limit, this.vy));
      }

      if (this.survivorFlash > 0) this.survivorFlash--;
    }

    draw(p) {
      p.push();
      p.translate(this.x, this.y);
      let heading = Math.atan2(this.vy, this.vx);
      p.rotate(heading);

      if (this.survivorFlash > 0) {
        p.noFill();
        p.stroke(217, 164, 103, p.map(this.survivorFlash, 0, 90, 0, 240));
        p.strokeWeight(2);
        p.circle(0, 0, this.size * 2.8 + Math.sin(p.frameCount * 0.3) * 4);
      }

      p.noStroke();
      if (this.type === 'A') {
        p.fill(96, 165, 250, 40);
        p.circle(0, 0, this.size * 2.1);
        p.fill(59, 130, 246);
        p.ellipse(0, 0, this.size * 1.3, this.size * 0.9);
        p.fill(147, 197, 253);
        p.circle(1, 0, this.size * 0.6);
      } else {
        p.fill(217, 119, 87, 40);
        p.circle(0, 0, this.size * 2.1);
        p.fill(198, 86, 62);
        p.ellipse(0, 0, this.size * 1.3, this.size * 0.9);
        p.fill(239, 152, 128);
        p.circle(1, 0, this.size * 0.6);
      }

      p.stroke(236, 239, 233, 85);
      p.strokeWeight(1.5);
      p.noFill();
      let waveOffset = Math.sin(this.wiggle) * 4;
      p.line(-this.size * 0.6, 0, -this.size * 1.4, waveOffset);

      p.noStroke();
      p.fill(255);
      p.circle(this.size * 0.45, -this.size * 0.25, 2.5);
      p.circle(this.size * 0.45, this.size * 0.25, 2.5);
      p.fill(18, 22, 20);
      p.circle(this.size * 0.55, -this.size * 0.25, 1.2);
      p.circle(this.size * 0.55, this.size * 0.25, 1.2);

      p.pop();
    }
  }

  window.initDerivaSim = function () {
    const tryMount = () => {
      const container = document.getElementById('p5-deriva-canvas-container');
      if (!container || typeof p5 === 'undefined') return;

      let targetW = container.clientWidth > 50 ? container.clientWidth : 800;
      let targetH = 420;

      if (!p5Instance) {
        canvasW = targetW;
        canvasH = targetH;
        p5Instance = new p5(derivaSketch, container);
      } else {
        canvasW = targetW;
        canvasH = targetH;
        if (p5Instance.resizeCanvas) {
          p5Instance.resizeCanvas(canvasW, canvasH);
        }
      }
    };

    tryMount();
    setTimeout(tryMount, 50);
    setTimeout(tryMount, 150);
  };

  const derivaSketch = function (p) {
    p.setup = function () {
      const container = document.getElementById('p5-deriva-canvas-container');
      canvasW = (container && container.clientWidth > 50) ? container.clientWidth : 800;
      canvasH = 420;
      const cv = p.createCanvas(canvasW, canvasH);
      if (container) {
        cv.parent(container);
      }
      p.frameRate(60);
      window.resetDerivaSim();
    };

    p.windowResized = function () {
      const container = document.getElementById('p5-deriva-canvas-container');
      if (container && container.clientWidth > 50) {
        canvasW = container.clientWidth;
        canvasH = 420;
        p.resizeCanvas(canvasW, canvasH);
      }
    };

    p.draw = function () {
      const container = document.getElementById('p5-deriva-canvas-container');
      if (container && container.clientWidth > 50) {
        if (Math.abs(container.clientWidth - canvasW) > 6) {
          canvasW = container.clientWidth;
          canvasH = 420;
          p.resizeCanvas(canvasW, canvasH);
        }
      }

      p.background(20, 25, 23);

      p.stroke(236, 239, 233, 10);
      p.strokeWeight(1);
      for (let x = 0; x < canvasW; x += 40) p.line(x, 90, x, canvasH);
      for (let y = 90; y < canvasH; y += 40) p.line(0, y, canvasW, y);

      if (founderZone && founderZone.active) {
        p.push();
        p.noStroke();
        p.fill(74, 222, 154, 20);
        p.circle(founderZone.x, founderZone.y, founderZone.r * 2);
        p.stroke(74, 222, 154, 90);
        p.strokeWeight(1.5);
        p.drawingContext.setLineDash([4, 4]);
        p.circle(founderZone.x, founderZone.y, founderZone.r * 2);
        p.drawingContext.setLineDash([]);
        p.noStroke();
        p.fill(134, 239, 189);
        p.textSize(10);
        p.textAlign(p.CENTER, p.CENTER);
        p.text('Novo território isolado', founderZone.x, founderZone.y - founderZone.r - 12);
        p.pop();
        founderZone.timer--;
        if (founderZone.timer <= 0) founderZone.active = false;
      }

      if (shockwave && shockwave.active) {
        p.push();
        p.noFill();
        p.stroke(239, 100, 100, shockwave.alpha);
        p.strokeWeight(3);
        p.circle(shockwave.x, shockwave.y, shockwave.r);
        shockwave.r += 12;
        shockwave.alpha -= 5;
        if (shockwave.alpha <= 0 || shockwave.r > shockwave.maxR) {
          shockwave.active = false;
        }
        p.pop();
      }

      alleleA = 0;
      alleleB = 0;

      if (bugs.length > 0 && bugs.length < maxPop) {
        let parent = bugs[Math.floor(Math.random() * bugs.length)];
        let child = new Bug(parent.type, canvasW, canvasH);
        child.x = parent.x + (Math.random() - 0.5) * 24;
        child.y = parent.y + (Math.random() - 0.5) * 24;
        bugs.push(child);
      }

      for (let b of bugs) {
        b.update();
        b.draw(p);
        if (b.type === 'A') alleleA++;
        else alleleB++;
      }

      simTimer++;
      if (simTimer >= 60) {
        simTimer = 0;
        genCount++;
        let total = alleleA + alleleB;
        if (total > 0) {
          // Modelo de Wright-Fisher (amostragem binomial)
          let pA = alleleA / total;
          let nextGenA = 0;
          for (let i = 0; i < total; i++) {
            if (Math.random() < pA) nextGenA++;
          }

          let assignedA = 0;
          for (let i = 0; i < total; i++) {
            if (assignedA < nextGenA) {
              bugs[i].type = 'A';
              assignedA++;
            } else {
              bugs[i].type = 'B';
            }
          }

          for (let i = total - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            let temp = bugs[i].type;
            bugs[i].type = bugs[j].type;
            bugs[j].type = temp;
          }

          alleleA = nextGenA;
          alleleB = total - nextGenA;

          histA.push(alleleA / total);
          histB.push(alleleB / total);
          if (histA.length > 120) {
            histA.shift();
            histB.shift();
          }

          let freqA = alleleA / total;
          let freqB = alleleB / total;
          if (freqA === 1.0 && (!activeBanner || activeBanner.timer <= 30)) {
            activeBanner = {
              text: 'Fixação do alelo A (azul): o alelo B foi extinto por deriva genética.',
              timer: 240,
              color: 'rgba(30, 58, 118, 0.94)',
              border: 'rgba(147, 197, 253, 0.8)'
            };
            statusMessage = 'Fixação alélica: o alelo A alcançou 100%, eliminando a variação por amostragem estocástica.';
          } else if (freqB === 1.0 && (!activeBanner || activeBanner.timer <= 30)) {
            activeBanner = {
              text: 'Fixação do alelo B (terracota): o alelo A foi extinto por deriva genética.',
              timer: 240,
              color: 'rgba(128, 48, 36, 0.94)',
              border: 'rgba(239, 152, 128, 0.8)'
            };
            statusMessage = 'Fixação alélica: o alelo B alcançou 100%, tornando a população monomórfica ao acaso.';
          }
        }
      }

      // Painel superior do gráfico de frequências
      p.push();
      p.fill(17, 20, 18, 225);
      p.stroke(236, 239, 233, 24);
      p.strokeWeight(1);
      p.rect(8, 6, canvasW - 16, 76, 10);

      let chartX = 18;
      let chartY = 12;
      let chartW = Math.max(140, canvasW * 0.42);
      let chartH = 64;

      p.stroke(236, 239, 233, 30);
      p.drawingContext.setLineDash([3, 3]);
      let midY = chartY + chartH / 2;
      p.line(chartX, midY, chartX + chartW, midY);
      p.drawingContext.setLineDash([]);

      p.noStroke();
      p.fill(160, 170, 164);
      p.textSize(9);
      p.textAlign(p.LEFT, p.CENTER);
      p.text('100%', chartX + chartW + 6, chartY + 6);
      p.text('50%', chartX + chartW + 6, midY);
      p.text('0%', chartX + chartW + 6, chartY + chartH - 6);

      if (histA.length > 1) {
        let step = chartW / Math.max(2, histA.length - 1);
        p.noFill();

        p.stroke(96, 165, 250);
        p.strokeWeight(2);
        p.beginShape();
        for (let i = 0; i < histA.length; i++) {
          let px = chartX + i * step;
          let py = chartY + (1 - histA[i]) * chartH;
          p.vertex(px, py);
        }
        p.endShape();

        p.stroke(217, 119, 87);
        p.strokeWeight(2);
        p.beginShape();
        for (let i = 0; i < histB.length; i++) {
          let px = chartX + i * step;
          let py = chartY + (1 - histB[i]) * chartH;
          p.vertex(px, py);
        }
        p.endShape();
      }

      let totalInd = alleleA + alleleB;
      let pctA = totalInd > 0 ? (alleleA / totalInd * 100).toFixed(1) : '0.0';
      let pctB = totalInd > 0 ? (alleleB / totalInd * 100).toFixed(1) : '0.0';

      let infoX = Math.max(chartX + chartW + 46, canvasW * 0.58);
      p.noStroke();
      p.textAlign(p.LEFT, p.TOP);

      p.fill(236, 239, 233);
      p.textSize(11);
      p.textStyle(p.BOLD);
      p.text(`Geração ${genCount}`, infoX, 16);
      p.textStyle(p.NORMAL);
      p.fill(160, 170, 164);
      p.text(`População: ${totalInd} / ${maxPop}`, infoX, 33);

      p.fill(96, 165, 250);
      p.circle(infoX + 4, 57, 7);
      p.fill(236, 239, 233);
      p.text(`A: ${pctA}%`, infoX + 12, 52);

      p.fill(217, 119, 87);
      p.circle(infoX + 74, 57, 7);
      p.fill(236, 239, 233);
      p.text(`B: ${pctB}%`, infoX + 82, 52);
      p.pop();

      if (activeBanner && activeBanner.timer > 0) {
        p.push();
        let bWidth = Math.min(canvasW - 28, 540);
        let bHeight = 42;
        let bx = (canvasW - bWidth) / 2;
        let by = canvasH - bHeight - 14;

        p.fill(activeBanner.color);
        p.stroke(activeBanner.border || 'rgba(236, 239, 233, 0.4)');
        p.strokeWeight(1.2);
        p.rect(bx, by, bWidth, bHeight, 8);

        p.noStroke();
        p.fill(255);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(11);
        p.textStyle(p.NORMAL);
        p.text(activeBanner.text, bx + bWidth / 2, by + bHeight / 2);

        activeBanner.timer--;
        p.pop();
      }

      if (p.frameCount % 6 === 0) {
        let elA = document.getElementById('deriva-freq-a');
        let elB = document.getElementById('deriva-freq-b');
        let barA = document.getElementById('deriva-bar-a');
        let barB = document.getElementById('deriva-bar-b');
        let elGen = document.getElementById('deriva-gen');
        let elPop = document.getElementById('deriva-pop');
        let elStatus = document.getElementById('deriva-status');

        let total = alleleA + alleleB;
        let pA = total > 0 ? (alleleA / total * 100).toFixed(1) : '0.0';
        let pB = total > 0 ? (alleleB / total * 100).toFixed(1) : '0.0';

        if (elA) elA.innerText = pA + '%';
        if (elB) elB.innerText = pB + '%';
        if (barA) barA.style.width = pA + '%';
        if (barB) barB.style.width = pB + '%';
        if (elGen) elGen.innerText = genCount;
        if (elPop) elPop.innerText = `${total} / ${maxPop}`;
        if (elStatus) elStatus.innerText = statusMessage;
      }
    };
  };
})();

// ==========================================================================
// 8. FALLBACK DE VÍDEOS PARA PROTOCOLO LOCAL (file://)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.protocol !== 'file:') return;

  document.querySelectorAll('#videos iframe').forEach((frame) => {
    const videoId = frame.src.match(/\/embed\/([^?]+)/)?.[1];
    if (!videoId) return;

    const fallback = document.createElement('div');
    fallback.className = 'video-fallback';
    fallback.innerHTML =
      '<a class="video-fallback-link" href="https://www.youtube.com/watch?v=' + videoId +
      '" target="_blank" rel="noopener noreferrer" aria-label="Abrir ' + frame.title + ' no YouTube">' +
      '<img class="video-fallback-thumb" src="https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg" alt="Miniatura: ' + frame.title + '">' +
      '<span class="video-fallback-overlay"><span class="video-fallback-play" aria-hidden="true">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
      '</span></span></a>';
    frame.replaceWith(fallback);
  });
});
