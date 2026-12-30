# 🌿 Sci-Nogueira: Guia de Criação de Aulas e Diretrizes para Agentes

Este documento é o guia definitivo para o design, estruturação, escrita e desenvolvimento de aulas interativas para o projeto **Sci-Nogueira**. Qualquer agente de IA ou desenvolvedor humano que for criar ou modificar aulas neste repositório **deve consultar e seguir estritamente estas diretrizes**.

---

## 1. Visão Geral e Filosofia

O Sci-Nogueira não é apenas um site de leitura. É uma **plataforma de experimentação científica e aprendizado imersivo**. Cada aula deve encantar visualmente, desafiar intelectualmente e convidar o aluno à interação.

**Pilares:**
1. **Rigor Acadêmico:** As explicações devem ser profundas, cientificamente precisas e fundamentadas. Não infantilize o conteúdo.
2. **Interatividade:** O aluno não deve apenas ler; deve manipular, testar e descobrir.
3. **Estética Premium:** Design moderno, limpo, responsivo, com transições suaves e tipografia elegante.
4. **Desconstrução do Senso Comum:** Toda aula deve combater armadilhas epistemológicas (ex: finalismo na evolução).

---

## 2. Tecnologias e Arquitetura Base

As aulas são construídas como páginas HTML estáticas (sem bundler nem passo de build), hospedadas diretamente no GitHub Pages:

* **HTML5 Semântico:** Uso rigoroso de `<header>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<footer>`.
* **Arquivos separados:** Preferir `index.html`, `style.css` e `script.js` em cada módulo (evitando arquivos monolíticos difíceis de manter).
* **Tailwind CSS (via CDN):** Estilização responsiva com suporte a Dark Mode (`dark`).
* **Alpine.js (`3.13.5` via CDN):** Reatividade e estado (abas, modais, quizzes, sliders).
* **p5.js (`1.9.0` via CDN):** Motor para laboratórios virtuais e simulações interativas.
* **KaTeX (`0.16.9` via CDN):** Renderização de equações matemáticas e fórmulas químicas.
* **Imagens otimizadas em `img/`:** Salvar imagens em **WebP** (ou SVG leve) com `loading="lazy"` e `alt` descritivo. **Não embutir imagens grandes em Base64 no HTML.** Os scripts `tools/embed_images_html.py` e `tools/img_to_base64.py` são mantidos apenas como legado.

> **Nota sobre conectividade:** Como o projeto utiliza CDNs externas, as páginas requerem conexão com a internet para carregar estilos, fontes e bibliotecas.

---

## 3. Design Gráfico e Identidade Visual

**Princípio central:** *Padronizar a engenharia e os metadados, nunca a estética das aulas.*

Cada módulo deve ter **direção visual própria** (paleta, tipografia, composição e mecânica interativa) adequada ao seu tema científico. Os pontos abaixo são recomendações gerais de qualidade, não um molde rígido:

* **Identidade intencional:** Evite copiar exatamente a aparência de outra aula ou usar templates genéricos.
* **Legibilidade em sala de aula:** O conteúdo precisa funcionar bem tanto em projetores quanto em telas de celular.
* **Dark Mode opcional:** Quando fizer sentido para o tema, ofereça alternância clara/escura com bom contraste.
* **Metadados obrigatórios:** Use `Sci-Nogueira` no `<title>`, inclua `<meta name="description">`, `lang="pt-BR"` e favicon apontando para `../assets/SciNogueira.svg`.

---

## 4. Estrutura Textual e Pedagógica da Aula

Toda nova aula deve seguir uma estrutura lógica e narrativa semelhante à aula "Origem da Vida e Evolução":

### 4.1. Seção Hero (Cabeçalho)
* Título imponente e instigante.
* Texto introdutório contextualizando o tema na história da ciência ou da Terra.
* Botões de ação (Call to Action) diretos para "Começar pela Teoria" ou "Abrir Simulador".

### 4.2. Alertas Epistemológicos
* Antes de entrar na matéria, destaque as **Armadilhas Conceituais**. Quais são os erros comuns que os alunos cometem ao estudar este assunto? (ex: Lamarckismo vs Darwinismo, Misturar Evolução com Progresso).

### 4.3. Corpo da Aula (O Conteúdo)
* Divida em seções lógicas (`1.`, `2.`, `3.`).
* **Rigor Acadêmico:** Não simplifique demais. Explique os mecanismos físicos, químicos ou biológicos envolvidos. Use equações matemáticas (via KaTeX) quando justificável (ex: Equilíbrio de Hardy-Weinberg, cinética química, termodinâmica).
* **Vocabulário Científico:** Sempre que um termo complexo for introduzido, crie um card lateral/inline explicando sua etimologia e definição formal.

### 4.4. Ilustrações e Mídia Local
* O texto deve ser bem ilustrado: evite longas paredes de texto sem diagrama, esquema vetorial ou imagem de suporte.
* Prefira imagens otimizadas em **WebP** (ou SVGs leves) salvas em `img/` dentro da pasta da aula, com nomes simples em minúsculas e sem acentos (ex.: `img/gimnosperma.webp`).
* Insira as imagens utilizando `<figure>` e `<figcaption>` explicativas, `alt` descritivo e `loading="lazy"` abaixo da dobra.

---

## 5. O Coração da Aula: O Laboratório Virtual (Simuladores)

O ápice de toda aula é o seu laboratório. Ele não é um vídeo, é um sistema interativo programado com **p5.js** e controlado por **Alpine.js**.

1. **O Canvas (p5.js):** Deve desenhar o sistema físico/biológico/químico.
2. **Telemetria (HUD):** O estado da simulação deve ser reportado de volta para o Alpine.js. Mostre gráficos (Histogramas, Gráficos de Linha), contadores (População, Concentração, Energia) em tempo real.
3. **Controles:** Use `input type="range"` (sliders) controlados pelo Alpine.js para permitir que o usuário altere as constantes do universo (ex: Taxa de Mutação, Quantidade de Comida, pH, Temperatura).
4. **Bancada de Desafios Didáticos:** Forneça botões que aplicam *presets* (Configurações Pré-definidas) de sliders para simular cenários específicos. Exemplo: "O que acontece se houver uma Escassez Severa?" -> O botão configura a comida para 10 e acelera a simulação.
5. **Efeitos Sonoros (Opcional, mas desejável):** Uso da Web Audio API para feedback sonoro suave (ex: nascimento, colisão).

---

## 6. Módulo de Fixação e Consumo Passivo

Ao final da aula, forneça maneiras do aluno testar o conhecimento.

* **Cinemateca (Vídeos):** Incorpore iframes de vídeos do YouTube que aprofundam o assunto. Use os canais mais renomados e respeitados na ciência (ex: Kurzgesagt, Primer, Khan Academy).
* **Quiz Interativo:** Criado com Alpine.js. Questões de múltipla escolha com rigor de vestibular/universidade, oferecendo feedback explicativo **imediato** após o clique.
* **Flashcards 3D:** Cartões virtuais giratórios (`perspective-1000` em CSS) com o conceito na frente e a definição no verso.

---

## 7. Checklist para Criação ou Refatoração de Aulas

Ao criar ou refatorar uma aula no repositório:

1. **Leia este guia**, o `PRODUCT.md` e o `README.md` para entender o escopo e as restrições.
2. **Defina uma direção visual original** para o tema (paleta, tipografia, composição e mecânica), mantendo consistência apenas de engenharia e metadados.
3. **Estruture os arquivos** em `index.html`, `style.css` e `script.js` dentro de uma pasta própria (`Disciplina_Tema/`).
4. **Garanta os metadados mínimos:** `lang="pt-BR"`, `<title>` com `Sci-Nogueira`, `<meta name="description">` e favicon `../assets/SciNogueira.svg`.
5. **Adicione imagens otimizadas em `img/`** (WebP/SVG), com `alt` descritivo e `loading="lazy"` abaixo da dobra — sem Base64 gigante no HTML.
6. **Projete a simulação ou interatividade central** de modo manipulável em tempo real e responsiva (projetor, desktop e celular).
7. **Inclua link de retorno ao portal (`../`)** e adicione a aula no catálogo de `index.html` e no `README.md`.
8. **Valide** acessibilidade básica (teclado, `:focus-visible`, contraste) e ausência de erros no console antes de publicar.

---
> **"Nada na biologia faz sentido, a não ser sob a luz da evolução."** — Theodosius Dobzhansky
*(Que isso sirva de norte para o desenvolvimento educacional deste projeto).*
