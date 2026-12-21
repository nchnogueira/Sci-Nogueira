# Plano de Reestruturação — Bio-N-Class

Este documento organiza a evolução técnica, estrutural e visual do **Bio-N-Class** em etapas incrementais, sem quebrar as aulas já publicadas e sem precisar adotar um framework ou bundler.

## Princípio central

> **Padronizar a engenharia, nunca a estética das aulas.**

Cada aula e simulador deve continuar com sua própria assinatura visual, narrativa e interatividade. A organização abaixo cuida apenas da qualidade do repositório, velocidade de carregamento, manutenção e profissionalismo da página inicial (`index.html`).

---

## Diagnóstico atual (linha de base)

| Item | Situação encontrada |
| :--- | :--- |
| Módulos publicados | 5 (4 de Biologia, 1 de Física) |
| Roadmap | 13 módulos planejados (Biologia: 3, Química: 5, Física: 5) |
| Peso dos HTMLs pesados | `OrigemVida_Evolucao/index.html` (~49 MB, 18 imagens Base64) e `Tipos_Reproducao/index.html` (~37 MB, 20 imagens Base64) |
| Tamanho do `.git` | ~139 MB (22 arquivos versionados) |
| Arquitetura dos módulos | Mista: 3 aulas em arquivo único (`OrigemVida_Evolucao`, `Selecao_Natural`, `Tipos_Reproducao`) e 2 separadas (`Fisica_Foguetes`, `Genetica_Mendeliana`) |
| Dependências | Carregadas via CDN (Tailwind, Alpine.js, p5.js, KaTeX, Google Fonts) — versões de Alpine divergem (`3.13.3` vs. `3.13.5`) |
| Deploy GitHub Pages | `.github/workflows/static.yml` publica `path: '.'` inteiro (inclui `tools/`, `scratch/` e `.bat`) |
| Arquivos auxiliares soltos | `scratch/fix_deriva.py` (script pontual antigo) e `executar_site.bat` em pastas específicas |
| Identidade e assets | Logo `BioNClass.svg` fica dentro de `Genetica_Mendeliana/img/` em vez de uma pasta global; mistura de `Bio-N-Class` e `Bio'N Class` nos `<title>` |

---

## Fases do plano

### Fase 1 — Nova página inicial (`index.html`) · *Em andamento*
- Romper com o visual anterior (grade verde, selo pulsante, 4 cartões de KPI genéricos, cartões padrão em 3 colunas).
- Construir uma interface original, marcante e funcional para alunos e professores (projetor, desktop e celular) encontrarem e abrirem as aulas com facilidade.
- Manter HTML/CSS/JS estáticos sem passo de build.
- Preservar todos os links reais das 5 aulas publicadas, do roadmap e do repositório.
- Registrar a verdade do produto em `PRODUCT.md` e as decisões visuais finais em `DESIGN.md`.

### Fase 2 — Limpeza e organização do repositório
- Criar `assets/` na raiz e mover o logo `Genetica_Mendeliana/img/BioNClass.svg` para `assets/BioNClass.svg` (atualizando as referências).
- Avaliar e remover `scratch/fix_deriva.py` (após confirmar que não é mais necessário).
- Centralizar ou documentar os utilitários em `tools/` e revisar os arquivos `executar_site.bat` (manter um único script na raiz ou apenas remover se não for usado).
- Ajustar `.github/workflows/static.yml` para não publicar arquivos internos (`tools/`, `scratch/`, `PRODUCT.md`, `PLANO.md`, `*.bat`) no GitHub Pages — copiando apenas os arquivos públicos para uma pasta `_site/` durante o workflow.
- Unificar o nome oficial `Bio-N-Class` nos `<title>` e cabeçalhos das aulas (corrigindo `Bio'N Class`).
- Criar `.gitignore` básico (ex.: `__pycache__/`, `*.pyc`, `.DS_Store`, `.impeccable/config.local.json`).

### Fase 3 — Extração e otimização das imagens pesadas
- Extrair as imagens embutidas em Base64 de:
  - `OrigemVida_Evolucao/index.html` (~49 MB → meta: < 3–5 MB no total da pasta)
  - `Tipos_Reproducao/index.html` (~37 MB → meta: < 3–5 MB no total da pasta)
- Salvar em `OrigemVida_Evolucao/img/` e `Tipos_Reproducao/img/`.
- Converter PNGs fotográficos/ilustrativos para **WebP** (qualidade ~80–85, redimensionando para largura máxima adequada à exibição).
- Trocar os `src="data:image/..."` por caminhos relativos (`img/nome-otimizado.webp`) com `loading="lazy"` abaixo da dobra e `alt` descritivo.
- Atualizar `README.md`, `index.html` e `tools/LESSON_CREATION_GUIDE.md` para refletir o novo peso e esclarecer que o site depende de conexão para carregar CDNs (removendo promessa imprecisa de "100% offline").
- *Opcional (mais avançado):* se o tamanho de `.git` continuar incomodando após a extração, avaliar limpeza de histórico com `git-filter-repo` (coordenado com cuidado, pois reescreve commits).

### Fase 4 — Higiene técnica gradual (sem padronizar estética)
- Sempre que uma aula existente for receber manutenção grande:
  - Separar JS e CSS em `script.js` e `style.css` (para evitar arquivos HTML de 4.000–6.500 linhas).
  - Atualizar dependências CDN divergentes (ex.: Alpine.js `3.13.3` → `3.13.5`).
  - Garantir metadados mínimos (`<title>`, `<meta name="description">`, `lang="pt-BR"`, favicon apontando para `../assets/BioNClass.svg`).
- Atualizar `tools/LESSON_CREATION_GUIDE.md` deixando explícito:
  - Cada aula deve ter direção visual própria (paleta, tipografia, composição e mecânica).
  - Imagens sempre em `img/` otimizadas (WebP), não em Base64 gigante no HTML.
  - Checklist mínimo de qualidade antes de publicar.

### Fase 5 — Expansão do catálogo (Roadmap)
- A cada nova aula adicionada (Biologia, Química ou Física):
  1. Criar pasta própria (`Disciplina_Tema/` ou padrão acordado).
  2. Definir identidade visual original para o tema.
  3. Usar imagens otimizadas em `img/` desde o primeiro commit.
  4. Adicionar entrada na página inicial (`index.html`) e no `README.md`.
  5. Testar em desktop e celular (e checar peso total da pasta).

---

## Checklist rápido de qualidade para novas aulas / revisões

- [ ] `<title>` usa `Bio-N-Class` e tem `<meta name="description">`
- [ ] Favicon aponta para `../assets/BioNClass.svg`
- [ ] Imagens em `img/` otimizadas (WebP/SVG), sem Base64 gigante no HTML
- [ ] `alt` descritivo nas imagens e navegação acessível por teclado
- [ ] Funciona em desktop, projetor e celular sem overflow horizontal
- [ ] Link incluído no portal `index.html` e no `README.md`
- [ ] Nenhum arquivo temporário ou de rascunho na pasta publicada
