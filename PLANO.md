# Plano de Reestruturação — Sci-Nogueira

Este documento organiza a evolução técnica, estrutural e visual do **Sci-Nogueira** em etapas incrementais, sem quebrar as aulas já publicadas e sem precisar adotar um framework ou bundler.

## Princípio central

> **Padronizar a engenharia, nunca a estética das aulas.**

Cada aula e simulador deve continuar com sua própria assinatura visual, narrativa e interatividade. A organização abaixo cuida apenas da qualidade do repositório, velocidade de carregamento, manutenção e profissionalismo da página inicial (`index.html`).

---

## Diagnóstico atual (linha de base)

| Item | Situação encontrada |
| :--- | :--- |
| Módulos publicados | 5 (4 de Biologia, 1 de Física) |
| Roadmap | 13 módulos planejados (Biologia: 3, Química: 5, Física: 5) |
| Peso dos HTMLs pesados | `Tipos_Reproducao/index.html` (~37 MB, 20 imagens Base64). `OrigemVida_Evolucao/` otimizado para **~1,7 MB** (17 WebPs + `style.css` + `script.js`) |
| Tamanho do `.git` | ~139 MB (histórico contém imagens Base64 antigas) |
| Arquitetura dos módulos | Mista: 2 aulas em arquivo único (`Selecao_Natural`, `Tipos_Reproducao`) e 4 separadas (`Citologia_Celulas`, `Fisica_Foguetes`, `Genetica_Mendeliana`, `OrigemVida_Evolucao`) |
| Dependências | Carregadas via CDN (Tailwind, Alpine.js `3.13.5`, p5.js `1.9.0`, KaTeX `0.16.9`, Google Fonts) |
| Deploy GitHub Pages | `.github/workflows/static.yml` publica apenas `_site/` (exclui `tools/`, `*.md` e arquivos internos) |
| Identidade e assets | Logo centralizado em `assets/SciNogueira.svg`; marca padronizada como `Sci-Nogueira` com favicon e `meta description` em todas as aulas |

---

## Fases do plano

### Fase 1 — Nova página inicial (`index.html`) · *Concluída*
- Romper com o visual anterior (grade verde, selo pulsante, 4 cartões de KPI genéricos, cartões padrão em 3 colunas).
- Construir uma interface original, marcante e funcional para alunos e professores (projetor, desktop e celular) encontrarem e abrirem as aulas com facilidade.
- Manter HTML/CSS/JS estáticos sem passo de build.
- Preservar todos os links reais das 5 aulas publicadas, do roadmap e do repositório.
- Registrar a verdade do produto em `PRODUCT.md`.

### Fase 2 — Limpeza e organização do repositório · *Concluída*
- Criar `assets/` na raiz, centralizar `assets/SciNogueira.svg` e remover a cópia duplicada em `Genetica_Mendeliana/img/`.
- Remover scripts temporários antigos e os 3 `executar_site.bat` redundantes.
- Ajustar `.github/workflows/static.yml` para publicar apenas arquivos públicos em `_site/`.
- Unificar o nome oficial `Sci-Nogueira`, favicons e `<meta name="description">` nas 5 aulas; alinhar Alpine.js em `3.13.5`.
- Remover placeholder quebrado de embriologia em `OrigemVida_Evolucao/index.html` e a cópia Base64 redundante do logo.
- Atualizar `.gitignore` (incluindo `.impeccable/`), `README.md`, `PRODUCT.md` e `tools/LESSON_CREATION_GUIDE.md`.

### Fase 3 — Extração e otimização das imagens pesadas · *Em andamento*
- Extrair as imagens embutidas em Base64 de:
  - ~~`OrigemVida_Evolucao/index.html` (~48 MB → **1,73 MB**, 17 WebPs em `img/`, concluído)~~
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
  - Garantir metadados mínimos (`<title>`, `<meta name="description">`, `lang="pt-BR"`, favicon apontando para `../assets/SciNogueira.svg`).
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

- [ ] `<title>` usa `Sci-Nogueira` e tem `<meta name="description">`
- [ ] Favicon aponta para `../assets/SciNogueira.svg`
- [ ] Imagens em `img/` otimizadas (WebP/SVG), sem Base64 gigante no HTML
- [ ] `alt` descritivo nas imagens e navegação acessível por teclado
- [ ] Funciona em desktop, projetor e celular sem overflow horizontal
- [ ] Link incluído no portal `index.html` e no `README.md`
- [ ] Nenhum arquivo temporário ou de rascunho na pasta publicada
