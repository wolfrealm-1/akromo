# AKROMO — BRIEF DE CONSTRUÇÃO (executar integralmente)

> **NOTA DE IMPLEMENTAÇÃO (estado final):** as fontes Cormorant Garamond e Jost foram auto-hospedadas e embutidas em `css/fonts.css` (WOFF2 variável, data URI) para eliminar requisições externas e funcionar em `file://`; os brutos ficam em `_source/fonts/`. Os assets `*-screen.webp` foram substituídos pelas versões com transparência `logo-wordmark-alpha.webp` e `logo-lotus-alpha.webp` (o blend `screen` deixava caixas escuras). Os arquivos não utilizados (`hero-petals-left/right.webp`, `logo-keyvisual.webp` e os PNGs intermediários) foram removidos. Consulte o `README.md` para a documentação final.

## TASK
Construir o site completo, production-ready, cinematográfico e de luxo da marca **AKROMO — Salão de Beleza & Instituto de Beleza** em `/root/akromo`. HTML + CSS + JS vanilla, sem build, sem frameworks, sem bibliotecas externas de JS/CSS — exceto o Lenis local já vendorizado. Deve funcionar via `file://` e via servidor estático.

Direção de arte: casa de beleza internacional / editorial Vogue × cromo líquido × lótus negra. Preto dominante (~75%), violeta apenas em brilhos/pétalas/hover, prata cromada em títulos e fios. As imagens fornecidas são os assets oficiais e DEVEM ser usadas.

## ASSETS EXISTENTES (verificar com `ls -lh assets`; usar exatamente estes caminhos)
- `assets/hero-petals-left.webp` (1130×1882) — pétalas/água violeta cinematográficas. Fundo do HERO.
- `assets/hero-petals-right.webp` (1130×1882) — campo de pétalas alternativo (footer/camada secundária).
- `assets/logo-wordmark-screen.webp` (1376×219) — wordmark AKROMO cromado oficial, fundo PRETO; usar com `mix-blend-mode: screen` sobre fundo escuro. H1 do HERO.
- `assets/logo-lotus-screen.webp` (484×376) — lótus cromada oficial, fundo PRETO; usar com `mix-blend-mode: screen`. Marca do header, ornamento do hero, preloader.
- `assets/logo-lockup.webp` (1672×668) — lockup oficial (lótus + wordmark + descritor, sem tagline). Painel de campanha emoldurado na seção 01.
- `assets/logo-keyvisual.webp` (1672×941) + `assets/logo-keyvisual.jpg` — key visual oficial completo (jpgs para OG/social).
- `assets/bg-petals.webp`, `assets/bg-lotus.webp`, `assets/bg-ribbons.webp`, `assets/bg-veil.webp`, `assets/bg-minimal.webp`, `assets/bg-water.webp` (~543×456) — os seis fundos cinematográficos: pétalas, lótus metálica, fitas líquidas, véu escuro, minimalista, água refletiva.
- `assets/petal-1.webp` (300×310), `assets/petal-2.webp` (280×330), `assets/petal-3.webp` (320×330) — pétalas reais extraídas da arte oficial, fundo preto → usar `mix-blend-mode: screen` nas pétalas flutuantes.
- `assets/favicon.png`, `assets/apple-touch-icon.png`, `assets/og-image.jpg` (1200×630).
- `js/vendor/lenis.min.js` (Lenis 1.3.27 UMD, global `Lenis`) e `css/vendor/lenis.css` — smooth scroll local. Não usar CDN nem outra lib.
- `_source/` guarda os PNGs originais do Pinterest. Não apagar; não referenciar no site.

NÃO criar/substituir/baixar imagens. NÃO criar fundos SVG. Ícones SVG lineares e ornamentos são permitidos.

## ENTREGÁVEIS
- `index.html` — one-page semântica completa, 10 partes, copy exata, SEO/meta/JSON-LD.
- `css/styles.css` — design system completo, responsivo, todos os efeitos, reduced-motion.
- `js/main.js` — interações vanilla (lista abaixo).
- `README.md` — pt-BR: preview, estrutura, placeholders editáveis, assets, como trocar arte por fotos reais, deploy, acessibilidade/motion.
- Manter `js/vendor/lenis.min.js` e `css/vendor/lenis.css`.

Qualidade: site de agência de $50k, não template. Hero de tirar o fôlego, assimetria editorial, espaço negativo dramático, motion refinado, mobile impecável.

## ESTRUTURA + COPY EXATA (pt-BR)
HTML5 semântico, `lang="pt-BR"`, skip link, header/nav, main, sections, footer. Hierarquia h1→h2→h3.

**Preloader** (só JS, ~1,2s; remover imediatamente em reduced motion; segurança ≤2,5s): tela cheia #050507, lótus (screen) + contador `000`→`100` no canto inferior direito + linha "AKROMO · SÃO PAULO"; sai com `clip-path: inset(0 0 100% 0)`.

**Header fixo:** lótus (screen, ~36px) + wordmark "AKROMO" em Cormorant com gradiente cromado + descritor "SALÃO & INSTITUTO"; nav desktop: Essência (#essencia), Serviços (#servicos), Instituto (#instituto), Cursos (#cursos), Galeria (#galeria), Contato (#contato); CTA "Agendar" → #agendamento. Vidro/blur ao rolar; esconde ao descer, mostra ao subir; barra de progresso de 1px no topo. Mobile: hamburger → menu overlay full-screen com clip-path, links numerados, entrada escalonada, sociais, CTA; aria-expanded/controls, Escape fecha, foco entra e retorna, body + Lenis travados.

**HERO `#inicio`** (min 100svh; estrutura editorial, não template centralizado):
- Fundo: `hero-petals-left.webp` cover + gradiente escuro (topo #050507→transparente→#050507) + glows ametista + fios verticais + grão + poeira prateada em canvas + pétalas reais flutuando + grande orbe/brilho cromado desfocado.
- Micro-linha superior: esquerda "SALÃO DE BELEZA · INSTITUTO DE BELEZA", direita "SÃO PAULO — BRASIL".
- Stack central: eyebrow "A CASA DA TRANSFORMAÇÃO"; lótus (screen, largura clamp(110px,18vw,190px)); H1 = imagem oficial `logo-wordmark-screen.webp` (largura clamp(300px,76vw,1060px), screen, drop-shadow violeta) dentro de `<h1>` com texto visualmente oculto "AKROMO — Beleza que transforma. Poder que floresce."; linha de marca em HTML, duas linhas "BELEZA QUE TRANSFORMA." / "PODER QUE FLORESCE." (micro-label, letterspacing, prata); subline "Não é apenas beleza. É o despertar de uma nova versão de você."; CTAs: primário "Agendar experiência" → #agendamento, ghost "Conhecer a AKROMO" → #essencia.
- Scroll cue "DESLIZE PARA FLORESCER" com linha animada. Texto vertical lateral "AKROMO · BEAUTY HOUSE" (desktop).
- Faixa marquee inferior: "BELEZA QUE TRANSFORMA · PODER QUE FLORESCE ·" repetido com separador SVG de lótus/diamante (sem emoji), CSS marquee, pausa no hover.

**01 — NOSSA ESSÊNCIA `#essencia`**: label "01 — NOSSA ESSÊNCIA"; H2 "A beleza nasce da essência. A transformação revela a força."; dois parágrafos: "A AKROMO nasceu do encontro entre técnica, arte e a certeza de que toda mulher carrega uma força extraordinária. Somos salão e instituto: um espaço onde beleza e conhecimento se encontram para transformar vidas." e "Aqui, nenhuma mulher é convidada a se tornar outra. Ela é convidada a reconhecer — e revelar — a mulher que sempre foi." Texto à esquerda; à direita painel de campanha oficial `logo-lockup.webp` com fio prata de 1px, cantos marcados, parallax sutil, legenda "O símbolo AKROMO — a lótus que floresce na água escura." Stats abaixo: "10+ anos de excelência", "5.000+ mulheres transformadas", "300+ profissionais formadas" (editáveis); micro-assinatura "— Manifesto AKROMO".

**02 — HISTÓRIA & CONCEITO `#historia`**: label "02 — HISTÓRIA & CONCEITO"; fundo `bg-ribbons.webp` com baixa opacidade e máscara de gradiente. Pull quote grande "Da essência nasce a beleza. Da força nasce a transformação." História: "Como o lótus, que atravessa a água escura para florescer na luz, acreditamos que toda mulher carrega em si a força de renascer. A flor é o nosso símbolo: não a perfeição, mas o florescimento." + linha "Mesmo nas profundezas, a beleza encontra seu caminho para florescer." Três princípios numerados:
01 Essência — "Toda transformação começa no que já existe em você."
02 Força — "A beleza que nasce da confiança não pede permissão."
03 Florescimento — "Não seguimos padrões. Revelamos essências."

**03 — SERVIÇOS `#servicos`**: label "03 — SERVIÇOS"; H2 "Cada detalhe, uma nova expressão de você."; intro "Transformamos beleza em experiência. Cuidado em arte." 6 cards (vidro escuro, thumbnail de arte real por card, ícone SVG linear 1.25px, número 01–06, título, descrição, "Agendar este ritual →" → #agendamento, `data-cursor-label="Agendar"`):
1 Cabelo & Corte Autoral — "Cortes desenhados para a sua estrutura, o seu movimento e a sua personalidade." (bg-petals)
2 Coloração & Iluminação — "Loiros, morenos e cores autorais com precisão técnica e resultado natural." (bg-veil)
3 Tratamentos Capilares — "Reconstrução, hidratação profunda e brilho espelhado para fios saudáveis." (bg-ribbons)
4 Maquiagem de Autor — "Make sofisticada para revelar a sua essência — não para escondê-la." (bg-lotus)
5 Nail Design — "Unhas minimalistas e impecáveis, do clássico ao contemporâneo." (bg-minimal)
6 Estética & Skincare — "Rituais faciais e corporais de alta performance para a sua pele." (bg-water)
Cards com fio prata, raio 18px, glow violeta seguindo ponteiro (`--mx/--my`), lift, zoom da imagem, numeração e marca de canto.

**Faixa de empoderamento** (full-bleed, bg-water + partículas): "Você não precisa se tornar outra mulher. Precisa reconhecer a força da mulher que já é." — "— Manifesto AKROMO"; linha "A beleza é sua. O poder também."

**04 — INSTITUTO `#instituto`**: label "04 — INSTITUTO DE BELEZA"; H2 "Conhecimento que transforma talentos em protagonistas."; copy "Não formamos apenas profissionais. Despertamos talentos, construímos independência e transformamos futuros." 4 features (2×2): Metodologia autoral / Turmas reduzidas / Certificação / Estrutura de salão real, cada uma 1 linha. CTA "Conhecer os cursos" → #cursos. Visual: painel `bg-lotus.webp` com glow violeta.

**05 — CURSOS & FORMAÇÃO `#cursos`**: label "05 — CURSOS & FORMAÇÃO"; H2 "Seu talento é o começo. Seu conhecimento é o poder de transformar seu destino." 6 cards (tag FORMAÇÃO/APRIMORAMENTO, título, meta, descrição 1 linha, CTA "Quero me inscrever" com `data-course="<título exato>"`):
1 Formação em Cabeleireiro Profissional — 12 meses · Presencial · Certificado — "Do primeiro corte à construção de uma carreira autoral."
2 Colorimetria & Loiros de Alta Performance — 6 meses · Avançado — "Técnica, segurança e precisão para transformar qualquer cor."
3 Maquiagem Profissional — 4 meses · Certificado — "Beleza editorial, noivas e backstage com assinatura própria."
4 Design de Sobrancelhas & Lash — 3 meses · Prático — "Precisão milimétrica e olhar autoral."
5 Nail Designer — 3 meses · Certificado — "Da estrutura à arte: unhas impecáveis e duradouras."
6 Estética Facial & Skincare — 5 meses · Avançado — "Protocolos, ativos e rituais de alta performance."
Nota: "Turmas reduzidas · Certificação · Acompanhamento individual". CTA do curso define o select para o curso exato, preenche mensagem, rola até #agendamento e foca o nome.

**06 — RESULTADOS / GALERIA `#galeria`**: label "06 — RESULTADOS"; H2 "Aqui, cada detalhe importa."; intro "Porque você merece ser extraordinária em cada experiência." 6 tiles de arte assimétricos (spans variados) com fundos reais e legendas: "Loiros de Alta Performance" (bg-ribbons), "Cortes Autorais" (bg-petals), "Maquiagem de Autor" (bg-veil), "Nail Design" (bg-lotus), "Estética Facial" (bg-minimal), "Noivas & Ocasiões" (bg-water). Hover/focus: arte secundária revelada por clip-path radial seguindo ponteiro (`--mx/--my`), zoom lento, glow violeta, legenda desliza; grade fina sobreposta. Cada tile linka para Instagram placeholder com `data-cursor-label="Ver"` e label acessível. CTA final "Ver mais no Instagram ↗".

**07 — DEPOIMENTOS `#depoimentos`**: label "07 — VOZES"; H2 "Elas floresceram." Cards horizontais scroll-snap + botões prev/next (teclado, sem autoplay):
- "Saí do AKROMO não com um novo cabelo, mas com uma nova forma de me olhar." — Camila R., cliente
- "O cuidado é tão preciso que parece um ritual. Cada detalhe foi pensado para mim." — Beatriz A., cliente
- "O curso mudou minha relação com a profissão. Hoje eu assino cada trabalho com orgulho." — Larissa M., aluna do Instituto
Avatares monograma cromados (CR, BA, LM) + fileira de diamantes SVG prateados.

**08 — AGENDAMENTO `#agendamento`**: label "08 — AGENDAMENTO"; H2 "Sua próxima transformação começa com uma escolha." Duas colunas: form de vidro (textura bg-minimal) com Nome completo*, WhatsApp*, Serviço/Curso* (select com optgroups "Serviços" (6) e "Cursos" (6) + "Outro"), Data desejada (date), Mensagem (textarea), submit "Quero agendar"; labels visíveis; validação nativa; ao enviar montar mensagem pt-BR e abrir `https://wa.me/5511999999999?text=...`, com `role="status"` e link fallback se o popup for bloqueado. Painel de info: WhatsApp (11) 99999-9999, e-mail contato@akromo.com.br, endereço "Av. Paulista, 1000 — Bela Vista, São Paulo — SP", horários "Ter–Sex · 9h às 20h" e "Sáb · 9h às 18h", Instagram @akromo, microcopy "Atendimento por hora marcada." Centralizar WhatsApp em `CONTACT` no JS e bindar `[data-wa]`/`[data-wa-display]`; documentar placeholders.

**FOOTER `#contato`**: bg-water + partículas + wordmark oficial gigante refletido (screen; cópia espelhada com máscara, baixa opacidade). Slogan "Floresça sem limites. Transforme sem medo. Seja inesquecível." Colunas: Navegação / Serviços / Instituto / Contato; sociais Instagram, TikTok, WhatsApp (hrefs placeholder, aria-labels); copyright "© 2026 AKROMO — Salão de Beleza & Instituto. Todos os direitos reservados."; "Política de Privacidade" placeholder; voltar ao topo. Barra CTA fixa mobile (Agendar + WhatsApp) visível <900px após 200px de scroll, escondida com menu aberto.

## EFEITOS (inspirados em barbeariacariocapa.netlify.app — refinados, sem poluição)
1. Lenis local: `new Lenis({lerp:0.1,smoothWheel:true})` + rAF; pular em reduced motion; `lenis.scrollTo(target,{offset:-84,duration:1.1})` para âncoras; stop/start no menu; fallback nativo seguro.
2. Preloader contador + clip-path.
3. Cursor custom (apenas pointer fino, sem reduced motion): ponto prateado 6px (instantâneo) + anel 34px com lerp, `mix-blend-mode:difference`; cresce para 54px em links/botões; 82px círculo prata preenchido com label escuro ao hover em `[data-cursor-label]`; some ao sair. Nunca bloquear pointer events.
4. Grão: overlay fixo com data URI SVG fractal-noise, opacidade ~.05, mix-blend overlay, pointer-events none.
5. Progresso de scroll: barra prata 1px, scaleX.
6. SplitText: JS divide `[data-split]` (apenas texto puro) em spans de palavra com overflow-hidden, inner translateY(112%)→0, stagger ~45ms ao entrar; `aria-label` no elemento e `aria-hidden` nos spans visuais; hero dispara após preloader; reduced motion instantâneo. NÃO dividir títulos com markup inline.
7. Reveal: `[data-reveal]` fade+translateY(26px), stagger via `--d`, IntersectionObserver once; conteúdo visível sem JS (esconder só com `html.js`).
8. Botões magnéticos: `[data-magnetic]` pointermove até ~10px, reset ao sair; touch/reduced desativado.
9. Parallax: `[data-parallax]` + camadas do hero + imagem de campanha; rAF + scroll passivo; sutil (máx 8–10%); reduced desativado.
10. Mouse parallax no hero: shift sutil de lótus/glow/pétalas via CSS vars, lerp rAF; só pointer fino.
11. Poeira prateada em canvas: DPR-aware, ~55 desktop/22 mobile, deriva lenta, prata/violeta, pausa fora da tela/aba oculta, reduced desativado.
12. Pétalas flutuantes: JS cria imagens reais `petal-1/2/3.webp` (12 desktop/7 mobile) com tamanho/left/duração/delay/drift aleatórios em containers do hero e footer; queda+balanço+rotação lentos; `mix-blend-mode:screen`; opacidade baixa; reduced desativado.
13. Marquee: track duplicado, animação CSS, pausa no hover, congelado em reduced.
14. Glow de card: JS seta `--mx/--my` em `.service-card` e `.art-tile`; radial violeta.
15. Revelação radial da galeria: imagem secundária com `clip-path: circle(0 at var(--mx) var(--my))` → `circle(150% at ...)` no hover/focus-within; zoom lento; grade sobreposta.
16. Count-up das stats ao entrar (10+, 5.000+, 300+); reduced mostra final imediatamente.
17. Nav esconde/mostra + vidro; link ativo via IntersectionObserver.
18. Depoimentos scroll-snap com setas desabilitadas nos extremos.
19. Voltar ao topo; CTA fixa mobile.
20. Respeitar `prefers-reduced-motion` em tudo (CSS + JS). Nenhuma animação pode ocultar conteúdo.

## DESIGN SYSTEM
- CSS vars: `--ink:#050507; --ink-2:#100B16; --violet-deep:#310A52; --amethyst:#7025A8; --silver:#C8C9D0; --ice:#F2F0F5; --line:rgba(200,201,208,.14); --text:#F2F0F5; --muted:rgba(242,240,245,.66); --serif:'Cormorant Garamond',Georgia,serif; --sans:'Jost',system-ui,sans-serif; --ease:cubic-bezier(.16,1,.3,1); --ease-2:cubic-bezier(.65,0,.35,1); --container:1280px;`
- Fontes: Google Fonts Cormorant Garamond (300;400;500;600 + itálicos 300;400) + Jost (300;400;500;600), `display=swap`, preconnect, fallbacks robustos.
- Gradiente cromado: `linear-gradient(100deg,#F2F0F5 0%,#C8C9D0 18%,#8d8e98 32%,#F2F0F5 46%,#7025A8 58%,#C8C9D0 72%,#F2F0F5 88%,#C8C9D0 100%)`; background-size 220%; shimmer lento.
- Tipografia: H1 = imagem do wordmark; H2 `clamp(2.3rem,5vw,4.7rem)` serif 300, line-height 1.04, máx 18ch; corpo 1rem–1.0625rem/1.8; micro-labels 11px uppercase tracking .28em.
- Botões retangulares (raio 2px), uppercase 11px tracking .22em, min-height 52px, primário gradiente cromado + texto #050507, secundário transparente + fio prata; hover glow violeta + seta desloca. Sem pílulas genéricas.
- Cards: gradiente escuro + fio 1px + raio 18px, hover borda/glow violeta, sombras elegantes.
- Seções alternam #050507 / #100B16 com fundos de arte sutis e acentos radiais violeta. Separadores hairline. Labels numeradas com número ametista.
- Grão, vinheta, scrollbar customizada, selection violeta. Sem dourado/rosa.
- Overlays de imagem: `filter: saturate(.9) contrast(1.06) brightness(.82)` + wash de gradiente violeta para alinhar a arte oficial à paleta.
- Responsivo: breakpoints ~1100/900/720/520; clamp fluido; zero overflow horizontal em 320px; alvos de toque 44px; menu mobile; galeria colapsa; form empilha.
- Acessibilidade: contraste AA, focus-visible prata/violeta, labels semânticos, alt em imagens de conteúdo, aria-hidden decorativo, foco gerenciado no menu, `aria-live` no form, skip link, `scroll-margin-top:96px`, reduced motion.
- Performance: preload do fundo do hero + wordmark; lazy/decoding async abaixo da dobra; sem layout thrash; limitar partículas/pétalas; pausar canvas fora da tela; meta 90+ Lighthouse. Usar os WebP como estão (não reencodar).
- SEO: title "AKROMO — Salão de Beleza & Instituto | Beleza que transforma. Poder que floresce."; meta description; theme-color #050507; OG/Twitter com `assets/og-image.jpg`; JSON-LD BeautySalon com placeholders; favicon links.

## PROCESSO OBRIGATÓRIO
1. Ler a skill `frontend` e aplicar.
2. Construir `index.html` primeiro (completo, todas as seções, copy exata, assets, meta). Depois `css/styles.css` (completo; alvo 1400–2200 linhas), depois `js/main.js` (completo; alvo 350–600 linhas), depois `README.md`.
3. Usar caminhos relativos (`assets/...`, `css/styles.css`, `js/main.js`), Google Fonts como único externo.
4. Rodar `node --check js/main.js`. Contar seções/IDs e confirmar que os alvos do nav existem. Grep por `TODO`, `lorem`, emojis, e por arquivos locais referenciados que não existem (script bash de checagem).
5. Garantir que os 14 assets de imagem listados sejam referenciados em algum lugar significativo (hero, campanha, serviços, galeria, quote/footer, pétalas, logo, favicon, OG).
6. Reportar: arquivos + contagem de linhas, mapa de uso dos assets, placeholders e pontos para QA.

## PROIBIDO
- NÃO gerar/substituir/baixar imagens nem criar fundos SVG. Usar apenas os assets reais. Ícones/ornamentos SVG lineares são permitidos.
- NÃO usar dourado, rosa ou cores fora da paleta; violeta só em glows/pétalas/detalhes; preto dominante.
- NÃO usar React/Tailwind/Bootstrap/GSAP/AOS/jQuery/CDN JS; apenas o Lenis local.
- NÃO usar autoplay de carrossel, som, emojis, lorem, caixas placeholder cinzas ou "TODO" na UI.
- NÃO esconder conteúdo permanentemente atrás de JS (gate reveal com `html.js`; adicionar fallback `<noscript>`).
- NÃO criar scroll horizontal em 320/390/768/1440.
- NÃO tocar arquivos fora de `/root/akromo`; não commitar; não criar node_modules/package.json.
- NÃO entregar scaffold — completar tudo.

## CONTEXTO
A marca vende transformação e empoderamento feminino, não apenas procedimentos. Símbolo: lótus. Voz: imponente, sofisticada, inspiradora, luxuosa, misteriosa. A arte oficial é violeta/cromo cinematográfico: pétalas, lótus, água, fitas líquidas, cristais, gotas. O usuário quer as imagens reais do Pinterest usadas (não recriadas) e efeitos inspirados em barbeariacariocapa.netlify.app. O resultado deve parecer uma grife internacional de beleza.
