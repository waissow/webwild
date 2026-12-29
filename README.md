<p align="center"><img src="banner-webwild.png" alt="Web Wild — eu construo o site da sua loja" width="100%"></p>

# Web Wild

**Eu fiz o site inteiro em React.**

Eu reconstruí toda a parte externa da Web Wild em React: a home, o hero fluido, a roda de projetos, o Ambiente Dev e a página da MCP. Eu compilo cada página em bundle próprio, sem CDN, e deixo o PHP só como casca das rotas e como sistema por trás. Eu fiz assim porque eu quero animação bonita de verdade, sem travar no celular.

[![Site](https://img.shields.io/badge/webwild.com.br-no_ar-7c3aed?style=for-the-badge&labelColor=0d0d13)](https://webwild.com.br)
[![React](https://img.shields.io/badge/React-18-f59e0b?style=for-the-badge&labelColor=0d0d13)](https://react.dev)
[![MCP](https://img.shields.io/badge/MCP-mcp.webwild.com.br-a855f7?style=for-the-badge&labelColor=0d0d13)](https://webwild.com.br/mcp)
[![Instagram](https://img.shields.io/badge/@webwild.com.br-Instagram-a855f7?style=for-the-badge&labelColor=0d0d13)](https://instagram.com/webwild.com.br)

## Como eu construí

Eu uso React 18 com `react-dom`, compilado com esbuild. Eu monto um bundle por página — `home.js`, `ambiente-dev.js`, `mcp-page.js` — e eu sirvo o conteúdo pronto no HTML antes do JavaScript assumir, pra página nunca abrir vazia no celular.

- **Hero fluido** — eu desenhei um cartão arredondado com fluido marmorizado animado em canvas, pill "Funciona com", título em Montserrat Thin e botão com seta. Eu pauso a animação fora da tela e eu respeito quem prefere menos movimento.
- **Roda de projetos** — eu fiz uma roda em React com as capas dos sites que eu construí: ela abre em tambor na rolagem, gira com arraste, toque e setas, e eu deixo a lista do lado pra ir direto a cada projeto.
- **Ambiente Dev** — eu reuni 55 repositórios que eu utilizo, cada um com capa, "para que serve" e explicação que eu escrevi, mais 6 elementos com demonstração animada. Eu fiz busca, filtro e copiar prompt em React.
- **MCP** — eu criei a MCP da Web Wild e eu sirvo ela em `mcp.webwild.com.br/mcp`, com página própria em [webwild.com.br/mcp](https://webwild.com.br/mcp). Eu deixo conectar em um minuto no Claude, Codex, Cursor, VS Code, Antigravity, Devin e Lovable.
- **Beleza em React, sistema em PHP** — eu faço tudo do externo e da beleza em React e eu não mexo no PHP do sistema: rotas, login, assinatura e o servidor da MCP continuam como estavam.

```jsx
// Eu monto cada página assim: conteúdo pronto no HTML,
// React assume e anima por cima.
createRoot(document.getElementById('ww-home')).render(<Home />)
```

## Planos de assinatura

Eu não trabalho com valor único. Eu trabalho com assinatura, em três planos distintos:

| Plano | Assinatura | O que eu entrego |
|---|---|---|
| **Comum** | **R$ 59,90/mês** | O essencial completo: Ágile com agendamento e CRM, W3D no uso diário, MCP e Ambiente Dev com prompts |
| **Explorer** ⭐ | **R$ 189,90/mês** | Tudo do Comum ampliado: W3D com uso ampliado e modelos mais fortes, Ambiente Dev completo, MCP completa e prioridade no suporte |
| **Infinito** | **R$ 599,00/mês** | Tudo do Explorer no máximo, sem limite razoável: W3D intensivo, ferramentas novas incluídas e prioridade máxima |

**Criação de site eu faço individual, por orçamento.** Eu converso com você, eu entendo a sua loja e eu fecho o valor do seu projeto — eu não uso tabela única pra site.

## O ecossistema que eu construí

Eu penso a Web Wild como um organismo vivo: cada parte conversa com a outra.

- **Web Wild** — eu construo o site que coloca a loja no mapa: [webwild.com.br](https://webwild.com.br)
- **Ágile by Web Wild** — eu organizo o agendamento e o CRM da mesma loja: [nexcrm.cloud](https://nexcrm.cloud)
- **W3D 3.4 Swayable** — eu criei a IA da Web Wild para devs: [webwild.com.br/w3d](https://webwild.com.br/w3d)
- **MCP da Web Wild** — eu coloquei a Web Wild dentro da sua IA: [webwild.com.br/mcp](https://webwild.com.br/mcp)
- **Ambiente Dev** — eu deixei só o que eu utilizo: [webwild.com.br/ambiente-dev](https://webwild.com.br/ambiente-dev)

<sub>Web Wild · Caxias/MA · eu atendo todo o Brasil · identidade: preto, fluido roxo e rosa, Montserrat Thin nos títulos, logo real do Instagram</sub>
