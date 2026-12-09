# AKROMO — Salão de Beleza & Instituto

Site institucional de uma página para a AKROMO, construído em HTML, CSS e JavaScript puros (sem build, sem frameworks). O visual parte das imagens reais fornecidas pela marca e de uma direção cinematográfica em preto profundo, violeta e prata.

## Como visualizar

Recomendado servir a pasta com qualquer servidor estático:

```bash
cd akromo
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

Também funciona abrindo `index.html` diretamente (`file://`), pois fontes e imagens são locais; um servidor é recomendado para testar o comportamento real de publicação.

## Estrutura

```text
akromo/
├── index.html              # marcação completa da página
├── css/
│   ├── fonts.css           # fontes variáveis locais embutidas (data URI)
│   ├── styles.css          # tokens, reset, header, hero, botões, preloader, cursor, menu mobile
│   ├── sections.css        # seções, galeria, depoimentos, formulários, footer, responsivo
│   ├── effects.css         # reveals, split text, parallax, pétalas, reduced motion, validação
│   └── vendor/lenis.css    # estilos do Lenis (local)
├── js/
│   ├── main.js             # todas as interações
│   └── vendor/lenis.min.js # Lenis 1.3.27 (local, MIT)
├── assets/                 # imagens otimizadas usadas pelo site
├── _source/                # PNGs originais e WOFF2 brutos (referência, não carregados)
├── BRIEF.md                # especificação completa de conteúdo e direção de arte
└── README.md
```

## Funcionalidades

- Preloader com contador e transição de entrada.
- Smooth scroll com Lenis (desativado em `prefers-reduced-motion`).
- Cursor customizado, botões magnéticos e brilho que segue o ponteiro em dispositivos com mouse.
- Reveals por scroll, títulos com split text, parallax e pétalas decorativas.
- Contadores animados de estatísticas.
- Menu mobile em tela cheia com `aria-expanded`, foco preso, `inert` no conteúdo e fechamento por Escape.
- CTA fixo no mobile, oculto nas seções de agendamento e no footer.
- Galeria: clique em qualquer tile troca a arte principal pela secundária com revelação pixelada em canvas, a partir do ponto clicado; segundo clique volta. Teclado (Enter/Espaço) usa o centro do tile. O link do Instagram fica em botão separado no canto do tile.
- Neon violeta: orbes desfocados com deriva lenta, pontos com halo e brilho extra no hero, seções e footer.
- Carrossel de depoimentos com setas e rolagem horizontal com snap.
- Formulário de agendamento com validação acessível; envio abre o WhatsApp com a mensagem preenchida.
- Botões de curso abrem o WhatsApp com a mensagem do curso e já selecionam o serviço no formulário.
- Fallback sem JavaScript: conteúdo visível, preloader oculto e reveals neutralizados; a galeria mantém o crossfade no hover.
- `prefers-reduced-motion`: sem pétalas, parallax, split text ou smooth scroll; a galeria troca de imagem instantaneamente no clique, sem canvas.

## Personalização

### Cores e tipografia

Os tokens ficam no início de `css/styles.css`, em `:root`:

```css
--ink: #050507;
--ink-2: #100b16;
--violet-deep: #310a52;
--violet: #7025a8;
--silver: #c8c9d0;
--white: #f2f0f5;
```

As fontes são Cormorant Garamond (títulos) e Jost (texto), auto-hospedadas como WOFF2 variável e embutidas em `css/fonts.css` via data URI. Isso elimina requisições externas e garante o mesmo resultado em `file://` e em servidor. Os arquivos brutos ficam em `_source/fonts/`.

### WhatsApp

O número aparece em dois lugares:

1. `js/main.js`, constante `WHATSAPP` (formato internacional, somente dígitos).
2. Links `https://wa.me/5511999999999` e o texto `(11) 99999-9999` no `index.html`.

Substitua todos os `5511999999999` pelo número real antes de publicar. Os links marcados com `data-wa` são atualizados automaticamente pelo JavaScript a partir da constante.

### Contato, endereço e redes

Procure no `index.html` por `contato@akromo.com.br`, `Av. Paulista`, `@akromo` e `@akromo` no TikTok. O bloco JSON-LD no `<head>` também contém e-mail, endereço, telefone e redes; mantenha os dois consistentes.

### Cursos

Cada card em `#cursos` tem um `data-course`. O texto do botão e a mensagem do WhatsApp usam esse valor. Ajuste nomes, descrições, duração e valores diretamente na marcação.

### Imagens

Mantenha os nomes dos arquivos em `assets/` ao substituir por fotos definitivas. A pasta `_source/` guarda os PNGs originais do Pinterest usados como referência e não é carregada pela página. Verifique os direitos de uso das imagens antes de publicar.

### Publicação

Ao publicar, troque as URLs relativas de `og:image`, `twitter:image` e da imagem do JSON-LD por URLs absolutas do domínio final, e adicione um `link rel="canonical"`. Atualize também `og:url` se necessário. Esses ajustes garantem pré-visualizações corretas em redes sociais e buscadores.

## Placeholders que precisam de dados reais

| Item | Onde |
| --- | --- |
| WhatsApp e telefone | `js/main.js` e links `wa.me` no HTML |
| E-mail | `contato@akromo.com.br` |
| Endereço | `Av. Paulista, 1000 — Bela Vista, São Paulo — SP` |
| Horários | Ter–Sex 9h–20h; Sáb 9h–18h |
| Instagram e TikTok | `@akromo` |
| Números das estatísticas | `10+`, `5.000+`, `300+` |
| Depoimentos | textos ilustrativos; substituir por reais autorizados |
| Cursos | nomes, descrições, duração e condições |
| Política de privacidade | link atual abre e-mail; substituir por página real |
| Mapa | ilustração estilizada; não é um mapa interativo |

Os títulos, serviços e textos institucionais seguem o briefing da marca. Revise dados de contato e alegações comerciais antes da publicação.

## Acessibilidade e desempenho

- Contraste, foco visível e rótulos ARIA revisados.
- Navegação por teclado no menu, acordeões de serviço e carrossel.
- Imagens com `alt`; ícones decorativos com `aria-hidden`.
- Conteúdo essencial visível sem JavaScript.
- Imagens em WebP/JPG otimizadas; fontes com `display=swap`.
- Sem requisições a terceiros: fontes embutidas, imagens locais e apenas o Lenis local como biblioteca.

## Compatibilidade

Navegadores modernos (Chrome, Edge, Firefox, Safari). `overflow: clip` tem fallback para `overflow: hidden`. Efeitos de blur e blend são progressivos: a página continua legível quando não suportados.

## Verificação realizada

- Larguras testadas: 320, 360, 390, 768, 900, 1024, 1081, 1200, 1440 e 1920 px, sem overflow horizontal.
- Console e `pageerror` limpos.
- Menu, formulário inválido/válido, botões de curso e links de WhatsApp testados.
- `prefers-reduced-motion` e cenário sem JavaScript testados.
- Galeria testada com clique (pixel swap), segundo clique, teclado, link do Instagram e fallback reduzido/sem JS.
- Âncoras internas, IDs duplicados e referências locais validados.

## Créditos e licenças

- Lenis — MIT (`js/vendor/lenis.min.js`).
- Cormorant Garamond e Jost — SIL Open Font License; arquivos auto-hospedados.
- Imagens e marca AKROMO — fornecidas pelo cliente/referências do Pinterest; confirmar licença de uso.
