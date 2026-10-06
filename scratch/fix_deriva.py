import sys

path = 'OrigemVida_Evolucao/index.html'

with open(path, 'rb') as f:
    raw = f.read()

# 1. Update tab button
old_btn = b"""<button @click="activeLab = 'deriva'; if(window.initDerivaSim) window.initDerivaSim();"
            :class="activeLab === 'deriva' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            class="px-3.5 py-2.5 sm:py-2 rounded-lg transition flex items-center justify-center gap-1.5 min-h-[44px]">
            <span>\xf0\x9f\x8e\xb2 Simulador 3: Deriva G\xc3\xaanica</span>
          </button>"""

# Match more flexibly if unicode byte differences exist
btn_target_fragment = b"activeLab = 'deriva'; if(window.initDerivaSim) window.initDerivaSim();"
btn_replacement_fragment = b"activeLab = 'deriva'; $nextTick(() => { if(window.initDerivaSim) window.initDerivaSim(); });"

if btn_target_fragment in raw:
    raw = raw.replace(btn_target_fragment, btn_replacement_fragment, 1)
    print("1. Button updated successfully!")
else:
    print("1. Button fragment already updated or not found.")

# 2. Update JS code
js_start_marker = b"    // ==============================================================\r\n    // SIMULADOR 3: DERIVA"
if js_start_marker not in raw:
    js_start_marker = b"// SIMULADOR 3: DERIVA"

idx_start = raw.find(js_start_marker)
if idx_start == -1:
    print("Error: JS start marker not found!")
    sys.exit(1)

# Find the start of function derivaControls
idx_fn = raw.find(b"function derivaControls()", idx_start)

# Find closing of the IIFE
idx_iife_end = raw.find(b"    })();", idx_fn)
if idx_iife_end == -1:
    print("Error: IIFE end marker not found!")
    sys.exit(1)

idx_end = idx_iife_end + len(b"    })();")

new_js = """    function derivaControls() {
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

    (function() {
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

      window.setDerivaPopCap = function(size) {
        maxPop = Math.max(20, Math.min(250, size));
        if (bugs.length > maxPop) {
          bugs = bugs.slice(0, maxPop);
        }
        activeBanner = {
          icon: '👥',
          text: `Capacidade populacional ajustada para N = ${maxPop}`,
          timer: 120,
          color: 'rgba(99, 102, 241, 0.95)'
        };
        statusMessage = `População regulada para N = ${maxPop}. Em populações menores, a deriva atua com maior intensidade e risco de fixação rápida.`;
      };

      window.triggerBottleneck = function() {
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
          alpha: 255,
          active: true
        };

        for (let b of bugs) {
          b.survivorFlash = 90;
        }

        activeBanner = {
          icon: '🌪️',
          text: `Efeito Gargalo: Catástrofe eliminou ${beforeCount - keep} indivíduos! Restaram ${keep} por puro acaso.`,
          timer: 200,
          color: 'rgba(239, 68, 68, 0.95)'
        };
        statusMessage = `Efeito Gargalo: Apenas ${keep} indivíduos sobreviveram por sorte pura! A recuperação populacional amplificará a composição dos sobreviventes.`;
      };

      window.triggerFounder = function() {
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
          icon: '🏝️',
          text: `Efeito Fundador: ${keep} pioneiros colonizaram um novo habitat isolado!`,
          timer: 200,
          color: 'rgba(59, 130, 246, 0.95)'
        };
        statusMessage = `Efeito Fundador: Nova colônia fundada por ${keep} pioneiros. As frequências alélicas futuras derivam exclusivamente dessa amostra inicial.`;
      };

      window.resetDerivaSim = function() {
        bugs = [];
        histA = [];
        histB = [];
        genCount = 1;
        simTimer = 0;
        shockwave = null;
        founderZone = null;
        activeBanner = {
          icon: '🔄',
          text: 'População restaurada com proporção 50% Alelo A (Azul) e 50% Alelo B (Vermelho).',
          timer: 150,
          color: 'rgba(16, 185, 129, 0.95)'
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
            p.stroke(251, 191, 36, p.map(this.survivorFlash, 0, 90, 0, 240));
            p.strokeWeight(2);
            p.circle(0, 0, this.size * 2.8 + Math.sin(p.frameCount * 0.3) * 4);
          }

          p.noStroke();
          if (this.type === 'A') {
            p.fill(56, 189, 248, 45);
            p.circle(0, 0, this.size * 2.2);
            p.fill(37, 99, 235);
            p.ellipse(0, 0, this.size * 1.3, this.size * 0.9);
            p.fill(96, 165, 250);
            p.circle(1, 0, this.size * 0.6);
          } else {
            p.fill(244, 63, 94, 45);
            p.circle(0, 0, this.size * 2.2);
            p.fill(225, 29, 72);
            p.ellipse(0, 0, this.size * 1.3, this.size * 0.9);
            p.fill(251, 113, 133);
            p.circle(1, 0, this.size * 0.6);
          }

          p.stroke(255, 255, 255, 90);
          p.strokeWeight(1.5);
          p.noFill();
          let waveOffset = Math.sin(this.wiggle) * 4;
          p.line(-this.size * 0.6, 0, -this.size * 1.4, waveOffset);

          p.noStroke();
          p.fill(255);
          p.circle(this.size * 0.45, -this.size * 0.25, 2.5);
          p.circle(this.size * 0.45, this.size * 0.25, 2.5);
          p.fill(15, 23, 42);
          p.circle(this.size * 0.55, -this.size * 0.25, 1.2);
          p.circle(this.size * 0.55, this.size * 0.25, 1.2);

          p.pop();
        }
      }

      window.initDerivaSim = function() {
        const tryMount = () => {
          const container = document.getElementById('p5-deriva-canvas-container');
          if (!container) return;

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

      const derivaSketch = function(p) {
        p.setup = function() {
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

        p.windowResized = function() {
          const container = document.getElementById('p5-deriva-canvas-container');
          if (container && container.clientWidth > 50) {
            canvasW = container.clientWidth;
            canvasH = 420;
            p.resizeCanvas(canvasW, canvasH);
          }
        };

        p.draw = function() {
          const container = document.getElementById('p5-deriva-canvas-container');
          if (container && container.clientWidth > 50) {
            if (Math.abs(container.clientWidth - canvasW) > 6) {
              canvasW = container.clientWidth;
              canvasH = 420;
              p.resizeCanvas(canvasW, canvasH);
            }
          }

          p.background(15, 23, 42);

          p.stroke(255, 255, 255, 8);
          p.strokeWeight(1);
          for (let x = 0; x < canvasW; x += 40) {
            p.line(x, 90, x, canvasH);
          }
          for (let y = 90; y < canvasH; y += 40) {
            p.line(0, y, canvasW, y);
          }

          if (founderZone && founderZone.active) {
            p.push();
            p.noStroke();
            p.fill(59, 130, 246, 25);
            p.circle(founderZone.x, founderZone.y, founderZone.r * 2);
            p.stroke(59, 130, 246, 80);
            p.strokeWeight(1.5);
            p.drawingContext.setLineDash([4, 4]);
            p.circle(founderZone.x, founderZone.y, founderZone.r * 2);
            p.drawingContext.setLineDash([]);
            p.noStroke();
            p.fill(147, 197, 253);
            p.textSize(10);
            p.textAlign(p.CENTER, p.CENTER);
            p.text('🏝️ Novo Território Isolado', founderZone.x, founderZone.y - founderZone.r - 10);
            p.pop();
            founderZone.timer--;
            if (founderZone.timer <= 0) founderZone.active = false;
          }

          if (shockwave && shockwave.active) {
            p.push();
            p.noFill();
            p.stroke(239, 68, 68, shockwave.alpha);
            p.strokeWeight(4);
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

          if (bugs.length > 0) {
            if (bugs.length < maxPop) {
              let parent = bugs[Math.floor(Math.random() * bugs.length)];
              let child = new Bug(parent.type, canvasW, canvasH);
              child.x = parent.x + (Math.random() - 0.5) * 24;
              child.y = parent.y + (Math.random() - 0.5) * 24;
              bugs.push(child);
            } else {
              if (Math.random() < 0.35) {
                let dIdx = Math.floor(Math.random() * bugs.length);
                let pIdx = Math.floor(Math.random() * bugs.length);
                bugs[dIdx].type = bugs[pIdx].type;
              }
            }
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
              histA.push(alleleA / total);
              histB.push(alleleB / total);
              if (histA.length > 120) {
                histA.shift();
                histB.shift();
              }
            }

            if (total > 0) {
              let freqA = alleleA / total;
              let freqB = alleleB / total;
              if (freqA === 1.0 && (!activeBanner || activeBanner.timer <= 30)) {
                activeBanner = {
                  icon: '⚡',
                  text: 'FIXAÇÃO DO ALELO A (AZUL)! O alelo B foi extinto por pura Deriva Gênica (sem seleção natural).',
                  timer: 240,
                  color: 'rgba(37, 99, 235, 0.95)'
                };
                statusMessage = '⚠️ Fixação Alélica: O alelo Azul alcançou 100%! Toda variação foi eliminada pelo acaso estocástico.';
              } else if (freqB === 1.0 && (!activeBanner || activeBanner.timer <= 30)) {
                activeBanner = {
                  icon: '⚡',
                  text: 'FIXAÇÃO DO ALELO B (VERMELHO)! O alelo A foi extinto por pura Deriva Gênica (sem seleção natural).',
                  timer: 240,
                  color: 'rgba(225, 29, 72, 0.95)'
                };
                statusMessage = '⚠️ Fixação Alélica: O alelo Vermelho alcançou 100%! A população tornou-se monomórfica por puro acaso.';
              }
            }
          }

          p.push();
          p.fill(15, 23, 42, 220);
          p.stroke(255, 255, 255, 20);
          p.strokeWeight(1);
          p.rect(8, 6, canvasW - 16, 76, 12);

          let chartX = 18;
          let chartY = 12;
          let chartW = Math.max(160, canvasW * 0.42);
          let chartH = 64;

          p.stroke(255, 255, 255, 25);
          p.drawingContext.setLineDash([3, 3]);
          let midY = chartY + chartH / 2;
          p.line(chartX, midY, chartX + chartW, midY);
          p.drawingContext.setLineDash([]);

          p.noStroke();
          p.fill(148, 163, 184);
          p.textSize(8);
          p.textAlign(p.LEFT, p.CENTER);
          p.text('100%', chartX + chartW + 4, chartY + 4);
          p.text(' 50%', chartX + chartW + 4, midY);
          p.text('  0%', chartX + chartW + 4, chartY + chartH - 4);

          if (histA.length > 1) {
            let step = chartW / Math.max(2, histA.length - 1);
            p.noFill();

            p.stroke(56, 189, 248);
            p.strokeWeight(2);
            p.beginShape();
            for (let i = 0; i < histA.length; i++) {
              let px = chartX + i * step;
              let py = chartY + (1 - histA[i]) * chartH;
              p.vertex(px, py);
            }
            p.endShape();

            p.stroke(244, 63, 94);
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

          let infoX = Math.max(chartX + chartW + 45, canvasW * 0.58);
          p.noStroke();
          p.textAlign(p.LEFT, p.TOP);

          p.fill(226, 232, 240);
          p.textSize(11);
          p.textStyle(p.BOLD);
          p.text(`Geração: ${genCount}`, infoX, 16);
          p.textStyle(p.NORMAL);
          p.fill(148, 163, 184);
          p.text(`População: ${totalInd} / ${maxPop}`, infoX, 32);

          p.fill(56, 189, 248);
          p.circle(infoX + 4, 56, 8);
          p.fill(226, 232, 240);
          p.text(`A: ${pctA}%`, infoX + 12, 51);

          p.fill(244, 63, 94);
          p.circle(infoX + 70, 56, 8);
          p.fill(226, 232, 240);
          p.text(`B: ${pctB}%`, infoX + 78, 51);

          p.pop();

          if (activeBanner && activeBanner.timer > 0) {
            p.push();
            let bWidth = Math.min(canvasW - 32, 540);
            let bHeight = 44;
            let bx = (canvasW - bWidth) / 2;
            let by = canvasH - bHeight - 14;

            p.fill(activeBanner.color);
            p.stroke(255, 255, 255, 100);
            p.strokeWeight(1.5);
            p.rect(bx, by, bWidth, bHeight, 10);

            p.noStroke();
            p.fill(255);
            p.textAlign(p.CENTER, p.CENTER);
            p.textSize(11);
            p.textStyle(p.BOLD);
            p.text(`${activeBanner.icon}  ${activeBanner.text}`, bx + bWidth / 2, by + bHeight / 2);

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
    })();"""

new_js_bytes = new_js.replace('\n', '\r\n').encode('utf-8')
raw = raw[:idx_fn] + new_js_bytes + raw[idx_end:]
print("2. JS code replaced successfully!")

# 3. Update Tab 3 container with x-init
old_tab_container = b'<div x-show="activeLab === \'deriva\'" x-transition class="space-y-6" x-data="derivaControls()">'
new_tab_container = b'<div x-show="activeLab === \'deriva\'" x-transition class="space-y-6" x-data="derivaControls()" x-init="$watch(\'activeLab\', val => { if(val === \'deriva\') { setTimeout(() => window.initDerivaSim && window.initDerivaSim(), 60); } })">'
if old_tab_container in raw:
    raw = raw.replace(old_tab_container, new_tab_container, 1)
    print("3. Tab container updated with x-init!")

# 4. Update Tab 3 sidebar buttons with population size controls
old_buttons_block = """              <button @click="triggerBottleneck()" class="w-full flex flex-col items-center p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-900/40 transition">
                <span class="font-bold text-sm">🌪️ Efeito Gargalo</span>
                <span class="text-[10px] mt-1 text-center opacity-80">Catástrofe dizima 90% da população aleatoriamente.</span>
              </button>
              
              <button @click="triggerFounder()" class="w-full flex flex-col items-center p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition">
                <span class="font-bold text-sm">🏝️ Efeito Fundador</span>
                <span class="text-[10px] mt-1 text-center opacity-80">Um pequeno grupo isola-se e coloniza nova área.</span>
              </button>

              <button @click="resetSim()" class="w-full mt-4 flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition text-sm font-semibold">
                🔄 Restaurar População
              </button>""".replace('\n', '\r\n').encode('utf-8')

new_buttons_block = """              <button @click="triggerBottleneck()" class="w-full flex flex-col items-center p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-900/40 transition shadow-sm">
                <span class="font-bold text-sm">🌪️ Efeito Gargalo</span>
                <span class="text-[10px] mt-1 text-center opacity-80">Catástrofe aleatória dizima 90% da população.</span>
              </button>
              
              <button @click="triggerFounder()" class="w-full flex flex-col items-center p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition shadow-sm">
                <span class="font-bold text-sm">🏝️ Efeito Fundador</span>
                <span class="text-[10px] mt-1 text-center opacity-80">Um pequeno grupo isola-se e coloniza nova área.</span>
              </button>

              <!-- Seletor do Tamanho da População (N) -->
              <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <div class="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex justify-between items-center">
                  <span>Tamanho da População ($N$):</span>
                  <span class="font-mono text-bio-600 dark:text-bio-400 font-black" x-text="popSize"></span>
                </div>
                <div class="grid grid-cols-2 gap-1.5 text-xs">
                  <button @click="setPopulationSize(25)" :class="popSize === 25 ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'" class="p-2 rounded-lg transition text-center text-[11px]">
                    ⚡ N = 25 (Rápida)
                  </button>
                  <button @click="setPopulationSize(150)" :class="popSize === 150 ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'" class="p-2 rounded-lg transition text-center text-[11px]">
                    🌐 N = 150 (Padrão)
                  </button>
                </div>
              </div>

              <button @click="resetSim()" class="w-full mt-2 flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition text-sm font-semibold">
                🔄 Restaurar População
              </button>""".replace('\n', '\r\n').encode('utf-8')

if old_buttons_block in raw:
    raw = raw.replace(old_buttons_block, new_buttons_block, 1)
    print("4. Sidebar buttons and N size selector updated!")

# 5. Update Telemetry and add Didactic Status Card
old_telemetry = """               <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
                 <span>Geração Estimada:</span>
                 <span id="deriva-gen" class="font-mono font-bold">1</span>
               </div>""".replace('\n', '\r\n').encode('utf-8')

new_telemetry = """               <div class="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                 <div class="flex justify-between items-center text-slate-500">
                   <span>Geração Estimada:</span>
                   <span id="deriva-gen" class="font-mono font-bold text-slate-800 dark:text-slate-200">1</span>
                 </div>
                 <div class="flex justify-between items-center text-slate-500">
                   <span>População Viva:</span>
                   <span id="deriva-pop" class="font-mono font-bold text-slate-800 dark:text-slate-200">150 / 150</span>
                 </div>
                 <!-- Card de Análise Didática Dinâmica -->
                 <div class="p-2.5 mt-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                   <div class="font-bold text-slate-700 dark:text-slate-200 mb-0.5 flex items-center gap-1">
                     <span>💡 Observação Científica:</span>
                   </div>
                   <div id="deriva-status">População inicial em equilíbrio genético (50% A, 50% B).</div>
                 </div>
               </div>""".replace('\n', '\r\n').encode('utf-8')

if old_telemetry in raw:
    raw = raw.replace(old_telemetry, new_telemetry, 1)
    print("5. Telemetry and Didactic card updated!")

# 6. Update canvas container style
old_canvas = b'<div class="bg-slate-900 rounded-2xl shadow-xl overflow-hidden relative ring-1 ring-white/10" style="min-h: 400px;">\r\n              <div id="p5-deriva-canvas-container" class="w-full h-full relative z-10 flex items-center justify-center min-h-[400px]"></div>\r\n            </div>'
new_canvas = b'<div class="bg-slate-900 rounded-2xl shadow-xl overflow-hidden relative ring-1 ring-white/10" style="min-height: 420px;">\r\n              <div id="p5-deriva-canvas-container" class="w-full h-full relative z-10 flex items-center justify-center min-h-[420px]"></div>\r\n            </div>'

if old_canvas in raw:
    raw = raw.replace(old_canvas, new_canvas, 1)
    print("6. Canvas container style updated!")

with open(path, 'wb') as f:
    f.write(raw)

print("ALL COMPLETED SUCCESSFULLY!")
