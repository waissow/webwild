<p align="center"><img src="prints/logo.png" width="140" alt="Símbolo da Web Wild"></p>

<h1 align="center">Web Wild — sites e programação para negócio local</h1>

<p align="center"><strong>Seu negócio fora da dependência só do Instagram: site rápido, bonito no celular e com caminho direto pro cliente chamar.</strong><br>Criadora da <strong>Ágile by Web Wild</strong> (nexcrm.cloud) — agendamento + CRM para lojas de veículos · Caxias/MA.</p>

<p align="center">
<a href="https://webwild.com.br"><img src="https://img.shields.io/badge/site-webwild.com.br-111111?style=for-the-badge" alt="Site"></a>
<a href="https://instagram.com/webwild.com.br"><img src="https://img.shields.io/badge/Instagram-%40webwild.com.br-e1306c?style=for-the-badge" alt="Instagram"></a>
<a href="https://ig.me/m/webwild.com.br"><img src="https://img.shields.io/badge/or%C3%A7amento-DM-16a34a?style=for-the-badge" alt="Orçamento"></a>
</p>

<p align="center"><img src="prints/01-site.jpg" alt="Abertura do site da Web Wild" width="860"></p>

> Este repositório é o código completo do site oficial da Web Wild, o mesmo que roda em [webwild.com.br](https://webwild.com.br). Sem segredo, sem chave, sem dado de cliente — só o site.

## Quem sou eu e por que a Web Wild existe

Eu sou o **Walysson Lima**, de Caxias/MA, estudante de Engenharia de IA & Química e programador. Criei a Web Wild porque vi o mesmo problema se repetir: negócio bom, com cliente todo dia no Instagram, mas sem um lugar próprio na internet. Se o algoritmo muda ou a conta cai, o negócio some junto.

A Web Wild resolve isso do jeito simples: um site seu, rápido, que abre bem no celular de qualquer cliente, mostra o que você vende, quanto custa e coloca o botão de chamar na frente dele. Sem mensalidade de plataforma, sem template genérico igual ao do concorrente.

Também construí a [Ágile by Web Wild](https://nexcrm.cloud), sistema de agendamento + CRM para lojas de veículos — é o tipo de sistema que eu sei fazer quando o cliente precisa de mais que um site.

## O site, na ordem em que o visitante vê

### 1. Abertura — proposta direta
Logo nos primeiros segundos a pessoa entende o que eu faço, pra quem é e como chamar. Busca de serviços logo na abertura pra quem já sabe o que quer.

![Abertura](prints/01-site.jpg)

### 2. Categorias — o que a gente constrói
Site institucional, catálogo, landing page, vitrine para lojas e sistema sob medida, em cartões visuais pra pessoa se reconhecer rápido.

![Categorias](prints/02-site.jpg)

### 3. Exemplos — veja como pode ficar
Carrossel horizontal com exemplos visuais de cada formato, arrastável no celular como nos apps que o cliente já usa.

![Exemplos](prints/03-site.jpg)

### 4. Processo — do primeiro oi ao site no ar
Três passos numerados, sem letra miúda: conversa, construção e entrega.

![Processo](prints/04-site.jpg)

### 5. Serviços e preços — preço na tela
**Site entre R$ 450 e R$ 700**, metade na entrada e metade na entrega, pronto em **2 dias** depois da entrada e do envio do material. Preço escondido não ajuda ninguém.

![Serviços e preços](prints/05-site.jpg)

### 6. Novidades, FAQ e chamada final
O que estamos construindo (incluindo a Ágile by Web Wild), dúvidas frequentes respondidas e chamada direta pra DM.

![Novidades e FAQ](prints/06-site.jpg)

## Serviços

| Serviço | Pra quem | O que entrega |
|---|---|---|
| Site institucional | Negócio local, profissional liberal | Página completa: serviços, fotos, localização, contato direto |
| Catálogo / vitrine | Loja que vende produto | Produtos organizados com chamada pro WhatsApp/DM |
| Landing page | Campanha, lançamento, captação | Uma página focada em uma ação só |
| Sistema sob medida | Quem precisa de painel, agenda, CRM | Como a Ágile by Web Wild: login, dados, automação |

Detalhes em [docs/servicos.md](docs/servicos.md) e o passo a passo em [docs/processo.md](docs/processo.md).

## Como trabalho

1. **Conversa** — você me chama na DM, conta do negócio e o que precisa. Eu digo preço fechado dentro da faixa e o que preciso de material.
2. **Entrada + material** — metade do valor e você manda logo, fotos e textos que já tem. O que faltar, eu ajudo a montar.
3. **Construção** — em 2 dias o site fica pronto pra você ver e pedir ajuste.
4. **Entrega** — aprovou, paga a outra metade e o site vai pro ar no seu domínio.

Sem fidelidade escondida: o site é seu.

## O que tem neste repositório

```
/
├── index.html            # estrutura, conteúdo, SEO, OG, JSON-LD
├── style.css             # visual escuro, responsivo, animações
├── script.js             # busca, carrossel, filtros, FAQ
├── 404.html              # página de erro no padrão da marca
├── imagens/              # WebP otimizadas + variantes 800w,
│                         # logo, favicons, ícones PWA, OG
├── prints/               # telas do site na ordem de leitura
├── docs/                 # serviços e processo detalhados
├── robots.txt / sitemap.xml / manifest.webmanifest
├── favicon.ico
└── .htaccess             # HTTPS, cache, compressão, segurança
```

## Decisões técnicas

- **Sem framework, de propósito.** HTML, CSS e JavaScript puros: carrega rápido em qualquer celular, hospeda em qualquer lugar e não prende o cliente a pilha pesada.
- **Imagens WebP com variante menor** (`-800.webp`) e `srcset`: o celular baixa a imagem do tamanho dele, não a de desktop.
- **Mobile como app**: navegação inferior fixa, carrossel arrastável com snap, alvos de toque grandes.
- **SEO de verdade**: title/description próprios, Open Graph com imagem 1200×630, JSON-LD, sitemap e robots.
- **Segurança no servidor**: `.htaccess` com HTTPS forçado, CSP, HSTS, cache de estáticos e compressão.
- **Acessibilidade**: contraste conferido, foco visível, FAQ com botão de verdade.

## Rodando localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Sem build, sem dependência: é abrir e editar.

## Publicando

Qualquer hospedagem Apache/PHP comum ou estática serve: suba os arquivos pra raiz do domínio mantendo a estrutura. O `.htaccess` cuida de HTTPS/cache/segurança onde o Apache estiver ativo.

## Autor

**Walysson Lima** — Engenharia de IA & Química · Caxias/MA
GitHub [@waissow](https://github.com/waissow) · Instagram [@webwild.com.br](https://instagram.com/webwild.com.br) · Orçamento: https://ig.me/m/webwild.com.br

## Licença

MIT — veja [LICENSE](LICENSE). A marca, o nome Web Wild e as imagens comerciais continuam sendo da Web Wild.


---

## A união: Web Wild + Ágile + W3D

A Web Wild é a casa que **cria** — e os produtos dela trabalham juntos:

| Produto | Papel | Onde vive |
|---|---|---|
| **Web Wild** | **Cria** — sites e sistemas para negócios locais | [webwild.com.br](https://webwild.com.br) · este repositório |
| **Ágile by Web Wild** | **Opera** — agendamento + CRM para lojas de veículos | [nexcrm.cloud](https://nexcrm.cloud) · [github.com/waissow/agile](https://github.com/waissow/agile) |
| **W3D by Web Wild** | **Pensa junto** — a IA própria da Web Wild (beta, produto final) | [github.com/waissow/w3d](https://github.com/waissow/w3d) |

O cliente descobre o negócio pelo site da **Web Wild**, agenda e é atendido pela **Ágile**, e o dono decide melhor com a **W3D**. Três produtos, uma assinatura.

**Web Wild cria. Ágile opera. W3D pensa junto.**
