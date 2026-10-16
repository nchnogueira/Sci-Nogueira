# 🌿 Bio-N-Class: Guia de Criação de Aulas e Diretrizes para Agentes

Este documento é o guia definitivo para o design, estruturação, escrita e desenvolvimento de aulas interativas para o projeto **Bio-N-Class**. Qualquer agente de IA ou desenvolvedor humano que for criar ou modificar aulas neste repositório **deve consultar e seguir estritamente estas diretrizes**.

---

## 1. Visão Geral e Filosofia

O Bio-N-Class não é apenas um site de leitura. É uma **plataforma de experimentação científica e aprendizado imersivo**. Cada aula deve encantar visualmente, desafiar intelectualmente e convidar o aluno à interação.

**Pilares:**
1. **Rigor Acadêmico:** As explicações devem ser profundas, cientificamente precisas e fundamentadas. Não infantilize o conteúdo.
2. **Interatividade:** O aluno não deve apenas ler; deve manipular, testar e descobrir.
3. **Estética Premium:** Design moderno, limpo, responsivo, com transições suaves e tipografia elegante.
4. **Desconstrução do Senso Comum:** Toda aula deve combater armadilhas epistemológicas (ex: finalismo na evolução).

---

## 2. Tecnologias e Arquitetura Base

As aulas são construídas como arquivos HTML únicos (Single Page Applications estáticas) para máxima portabilidade, sem necessidade de servidores complexos.

* **HTML5 Semântico:** Uso rigoroso de `<header>`, `<main>`, `<section>`, `<article>`, `<figure>`, `<footer>`.
* **Tailwind CSS (via CDN):** Utilizado para toda a estilização. Deve incluir suporte a Dark Mode (classe `dark`).
* **Alpine.js (via CDN):** Para reatividade, estado (ex: controle de abas, modais, quizzes, sliders) e integração entre a interface e os scripts.
* **p5.js (via CDN):** O motor oficial para construir os **Laboratórios Virtuais e Simulações**.
* **KaTeX:** Para renderização elegante de equações matemáticas e fórmulas químicas.
* **Python (`tools/embed_images_html.py`):** Script no projeto usado para converter imagens locais em Base64 no final do arquivo HTML, garantindo que o arquivo seja 100% independente.

---

## 3. Design Gráfico e Identidade Visual

O design deve gerar um efeito "WOW" imediato no usuário.

* **Cores (Paleta Tailored):** Evite cores genéricas. O projeto utiliza tons terrosos, verdes e azuis profundos. A configuração do Tailwind no `<head>` das aulas já inclui cores personalizadas como `bio` (tons de verde) e `fossil` (tons terrosos).
* **Tipografia:** 
  * Fontes do Google: **Inter** (para textos longos, leitura confortável) e **Outfit** (para títulos, badges e destaque, com pesos Black/Bold).
* **Dark Mode:** O layout deve alternar perfeitamente entre temas claro e escuro. Use fundos como `bg-fossil-50` para claro e `bg-slate-950` para escuro.
* **Componentes Visuais:**
  * Uso de bordas arredondadas (`rounded-xl`, `rounded-2xl`).
  * Sombras suaves (`shadow-sm`, `shadow-lg`, `shadow-bio-500/25`).
  * Efeitos de Glassmorphism (fundos translúcidos com `backdrop-blur`).
  * Micro-animações e transições (ex: `transition hover:scale-105 active:scale-95`).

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

### 4.4. Integração de Ilustrações e Canva MCP
* O texto **deve ser densamente ilustrado**. Nenhuma parede de texto longa deve existir sem uma imagem de suporte, diagrama ou infográfico.
* **Agentes de IA:** Para encontrar imagens reais, ícones, ou gerar designs complementares, **façam consultas ativas ao servidor MCP do Canva** configurado neste ambiente (ex: ferramentas de `search-designs`, `get-assets`, ou `generate-image`).
* Insira as imagens no HTML sempre utilizando as tags semânticas `<figure>` e `<figcaption>` explicativas.
* *Nota:* Durante o desenvolvimento por um agente, o src das tags `<img>` deve ser configurado como imagens locais e o agente deve instruir o usuário (ou rodar sozinho) o script `embed_images_html.py` para embuti-las em Base64 no HTML final.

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

## 7. Instruções Diretas para Agentes de IA Futuros

Ao receber o prompt do usuário para "Criar uma nova aula sobre o tema X":

1. **Leia este guia** para relembrar as diretrizes estéticas e arquiteturais.
2. **Leia o `README.md`** para saber o escopo da aula dentro do catálogo.
3. **Pesquise KIs (Knowledge Items)** se houver alguma diretriz adicional.
4. **Consulte o MCP do Canva:** Busque por imagens, ícones ou templates relevantes para ilustrar o conteúdo usando ferramentas do MCP do Canva. Se não encontrar imagens prontas, avalie usar `generate-image` ou criar representações esquemáticas (SVGs) quando apropriado.
5. **Estruture o HTML Base:** Copie a estrutura (headers, fonts, tailwind config, dark mode setup) baseada no arquivo `OrigemVida_Evolucao/index.html`.
6. **Escreva o Conteúdo:** Aja como um Ph.D. em biologia/química/física apaixonado pelo ensino. Construa o texto, as metáforas e o vocabulário.
7. **Projete a Simulação:** Pense profundamente: "Qual sistema físico ou matemático rege esse conceito? Como posso modelá-lo no p5.js de forma que o aluno possa mexer nas variáveis?". Escreva o código do p5.js embarcado no arquivo.
8. **Finalize as Imagens:** Garanta que todas as tags `<img>` usem imagens locais, e em seguida rode o script `python tools/embed_images_html.py` para isolar essas imagens no final do arquivo HTML.
9. **Entregue ao usuário** para avaliação e feedback interativo (teste a responsividade e o dark mode).

---
> **"Nada na biologia faz sentido, a não ser sob a luz da evolução."** — Theodosius Dobzhansky
*(Que isso sirva de norte para o desenvolvimento educacional deste projeto).*
