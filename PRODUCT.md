# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primário:** Alunos e professores de Ensino Fundamental II e Ensino Médio acessando aulas digitais e simuladores interativos no navegador — em sala de aula (projetor/desktop), laboratório de informática ou estudo autônomo (celular/tablet).
- **Secundário:** Educadores e desenvolvedores curiosos que consultam o repositório aberto no GitHub para estudar, adaptar ou reutilizar as aulas sob GPL-3.0.

## Product Purpose

O **Bio-N-Class** reúne aulas digitais completas e simulações interativas de Ciências da Natureza (Biologia, Física e Química) em um portal aberto, direto no navegador e sem instalação. O portal existe para permitir que alunos e professores encontrem rapidamente a aula ou simulador desejado e entrem nele com o mínimo de atrito.

Sucesso significa:
- O visitante entende imediatamente o que é o Bio-N-Class e quais experiências estão disponíveis.
- Professores e alunos escolhem e abrem qualquer aula/simulador publicado em um clique (com leitura clara em projetor e celular).
- O projeto comunica rigor científico e autoria individual genuína, sem parecer um template genérico.

## Positioning

Cada aula e simulador do Bio-N-Class combina fundamentação teórica rigorosa, combate a erros conceituais comuns, avaliação formativa integrada e simulações manipuláveis em tempo real — e **cada aula possui sua própria assinatura visual e pedagógica original**, em vez de um molde estético único.

## Operating Context

- Hospedado via GitHub Pages a partir da branch `main` (`https://nchnogueira.github.io/Bio-N-Class/`).
- Usado tanto em projetores de sala de aula (boa legibilidade à distância) quanto em computadores, tablets e celulares.
- Fluxo típico: abrir o portal → localizar a aula por disciplina ou tema → abrir o módulo diretamente em outra pasta (`/OrigemVida_Evolucao/`, `/Selecao_Natural/`, `/Tipos_Reproducao/`, `/Genetica_Mendeliana/`, `/Fisica_Foguetes/`).

## Capabilities and Constraints

- **Stack obrigatória:** HTML5, CSS3 e JavaScript estáticos, **sem bundler nem passo de build**, hospedáveis diretamente no GitHub Pages.
- **Conectividade:** Uso online no navegador (dependências externas via CDN são aceitáveis; o foco técnico é otimizar e extrair imagens pesadas para pastas locais, e não forçar funcionamento 100% offline).
- **Autonomia estética das aulas:** Não padronizar visualmente as aulas entre si. Cada módulo preserva identidade visual própria; apenas organização de arquivos, metadados e higiene de repositório são padronizados.
- **Conteúdo real publicado (5 módulos):**
  1. `OrigemVida_Evolucao/` — Biologia — Aula Interativa (abiogênese/biogênese, Miller-Urey, hipóteses autotrófica/heterotrófica, Lamarckismo, Darwinismo, Neodarwinismo).
  2. `Selecao_Natural/` — Biologia — Simulador (baseado em agentes, 5 traços quantitativos, curvas KDE, laboratório de mutações).
  3. `Tipos_Reproducao/` — Biologia — Aula Interativa (assexuada vs. sexuada, variabilidade genética, mecanismos evolutivos, estratégias biológicas).
  4. `Genetica_Mendeliana/` — Biologia — Aula + Simulador (1ª e 2ª Leis de Mendel, quadro de Punnett, simulação estocástica, mitose/meiose, cariótipo, aneuploidias, CRISPR-Cas9).
  5. `Fisica_Foguetes/` — Física — Simulador (`FogueteLab`, foguetes de garrafa PET, cinemática, balística, reação ácido-base, 3ª Lei de Newton, MOBFOG).
- **Roadmap planejado (13 módulos ainda não publicados):** Biologia (3), Química (5), Física (5).
- **Aviso honesto:** Até a extração das imagens, `OrigemVida_Evolucao` (~49 MB) e `Tipos_Reproducao` (~37 MB) ainda têm mídia embutida em Base64.

## Brand Commitments

- **Nome oficial:** `Bio-N-Class` (evitar variações como `Bio'N Class`).
- **Autor:** Nícolas Chenquel Nogueira (`https://github.com/nchnogueira`).
- **Licença:** GPL-3.0.
- **Logo existente:** `Genetica_Mendeliana/img/BioNClass.svg` (será movido para `assets/` em etapa posterior de reorganização).
- **Links externos reais:** `https://github.com/nchnogueira/Bio-N-Class` e `https://github.com/nchnogueira/projetos-educacionais`.

## Evidence on Hand

- 5 aulas/simuladores reais e navegáveis em subdiretórios próprios.
- `README.md` com descrição e roadmap de 13 módulos planejados.
- `Genetica_Mendeliana/img/BioNClass.svg` (logotipo vetorial existente).
- **Ausências (não inventar):** não existem depoimentos, métricas de acesso/alunos, logos de escolas/parceiros nem prêmios. Não fabricar números ou citações.

## Product Principles

1. **Originalidade acima de molde:** Tanto o portal quanto cada aula devem ter identidade própria e intencional, evitando estética genérica de template.
2. **Clareza imediata em sala de aula:** O portal precisa funcionar tão bem projetado na parede de uma turma quanto em um celular.
3. **Rigor sem burocracia:** Ciência bem fundamentada e interativa, entregue em HTML estático simples de manter e hospedar.
4. **Honestidade técnica:** Sem promessas infladas (como "100% offline" enquanto depender de CDNs) e sem métricas inventadas.

## Accessibility & Inclusion

- Suporte a navegação por teclado com `:focus-visible`, bom contraste em texto e controles, e respeito a `prefers-reduced-motion`.
- Responsividade real entre celular, desktop e projetor.
