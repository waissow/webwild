/* ============================================================
   Web Wild — script.js (JS puro, zero dependência de CDN)
   ------------------------------------------------------------
   Nada aqui depende de GSAP ou de qualquer biblioteca: se a CDN
   cair, o conteúdo aparece do mesmo jeito. Cada módulo roda
   isolado (try/catch) para um erro nunca derrubar os outros, e
   o reveal é o primeiro a rodar.

   HOOKS ESPERADOS NO HTML (canônicos; aliases entre parênteses)
   - Reveal ....... .reveal ou [data-reveal]
                    (+ data-reveal-delay="120" em ms, opcional)
                    JS adiciona .visivel (e .is-visible) ao entrar.
   - Carrossel .... [data-carrossel]
                      [data-carrossel-trilho]   (área rolável)
                        [data-carrossel-item]   (ou filhos do trilho)
                      [data-carrossel-anterior] / [data-carrossel-proximo]
                      [data-carrossel-progresso] (barra; ou <progress>)
                      [data-carrossel-pontos]    (opcional; JS gera)
                      [data-carrossel-contador]  (opcional; "2 / 5")
   - Busca pílula . #busca ou [data-busca-input] (input[type=search])
                    cards: [data-busca="texto pesquisável"]
                    vazio: [data-busca-vazio] (JS cria se faltar)
                    limpar: [data-busca-limpar] (opcional)
                    contagem: [data-busca-resultados] (opcional)
   - Chips explore  [data-chip="categoria"] (data-chip="todos" = tudo)
                    card casa por data-categoria / data-categorias /
                    data-tags; combina com a busca (E lógico).
   - Contadores ... [data-contador="700"] (+ data-contador-prefixo,
                    -sufixo, -decimais, -duracao, -inicio opcionais)
   - FAQ .......... .faq-lista details>summary  OU
                    [data-faq-botao] + painel via aria-controls /
                    [data-faq-painel]
   - Nav mobile ... .menu-botao ([data-menu-botao]) controla
                    #menu-principal (.nav / [data-menu]);
                    link ativo por seção: .ativo + aria-current.
   - Marquee ...... [data-marquee] > [data-marquee-trilho]
                    (aliases legados: .faixa > .faixa-trilho)
   - Tilt ......... [data-tilt] (+ data-tilt-max="6"), e os cards
                    legados .servico/.projeto fora de carrossel.
   - Extras ....... .topo ganha .rolado ao rolar; #ano = ano atual.

   prefers-reduced-motion: conteúdo visível de imediato, sem
   marquee/tilt/rolagem suave; contadores já no valor final.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var win = window;

  /* ---------- utilidades ---------- */
  function $(seletor, contexto) {
    try { return (contexto || doc).querySelector(seletor); } catch (e) { return null; }
  }
  function $$(seletor, contexto) {
    try {
      return Array.prototype.slice.call((contexto || doc).querySelectorAll(seletor));
    } catch (e) { return []; }
  }
  function limitar(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function seguro(nome, fn) {
    try { return fn(); } catch (erro) {
      if (win.console && console.warn) console.warn('[Web Wild] "' + nome + '" falhou:', erro);
      return null;
    }
  }
  /* minúsculas, sem acento, espaços normalizados — busca e chips */
  function normalizar(texto) {
    return String(texto == null ? '' : texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function tokensDe(texto) {
    return normalizar(texto).split(/[\s,;|/]+/).filter(Boolean);
  }

  var mqReduzido = win.matchMedia('(prefers-reduced-motion: reduce)');
  var mqMouse = win.matchMedia('(hover: hover) and (pointer: fine)');
  var reduzido = mqReduzido.matches;
  var temIO = 'IntersectionObserver' in win;

  /* ============================================================
     1) REVEAL ON SCROLL — IntersectionObserver, sem CDN.
        Quem já está na tela aparece na hora (sem piscar escondido);
        sem IO ou com reduced-motion, tudo aparece de uma vez.
     ============================================================ */
  function mostrar(el) {
    el.classList.add('visivel', 'is-visible', 'revelado');
  }
  function revelarTudo() {
    $$('.reveal, [data-reveal]').forEach(mostrar);
  }
  function initReveal() {
    var els = $$('.reveal, [data-reveal]');
    if (!els.length) return;
    if (reduzido || !temIO) { revelarTudo(); return; }

    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        mostrar(entrada.target);
        obs.unobserve(entrada.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    els.forEach(function (el) {
      var atraso = parseInt(el.getAttribute('data-reveal-delay'), 10);
      if (!isNaN(atraso) && atraso > 0) {
        el.style.setProperty('--reveal-delay', atraso + 'ms');
        el.style.transitionDelay = atraso + 'ms';
      }
      var r = el.getBoundingClientRect();
      if (r.top < win.innerHeight && r.bottom > 0) mostrar(el); /* já visível */
      else obs.observe(el);
    });

    /* Rede de segurança: nada pode ficar invisível para sempre. */
    win.setTimeout(function () {
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < win.innerHeight * 1.5) mostrar(el);
      });
    }, 3000);
  }

  /* ============================================================
     2) BUSCA PÍLULA + CHIPS EXPLORE — um filtro só, combinados.
        Cards: [data-busca]. Busca casa todos os termos (sem
        acento); chip casa a categoria do card. Estado vazio,
        contagem acessível e evento 'webwild:filtro' p/ o resto
        da página (ex.: carrossel recalcular setas/progresso).
     ============================================================ */
  var filtro = { termo: '', chip: 'todos' };

  function cardCasaBusca(card) {
    if (!filtro.termo) return true;
    var texto = normalizar(
      (card.getAttribute('data-busca') || '') + ' ' +
      (card.getAttribute('data-palavras') || '') + ' ' +
      (card.getAttribute('data-categoria') || '') + ' ' + (card.textContent || '')
    );
    return tokensDe(filtro.termo).every(function (termo) {
      return texto.indexOf(termo) !== -1;
    });
  }
  function cardCasaChip(card) {
    if (!filtro.chip || filtro.chip === 'todos' || filtro.chip === 'all') return true;
    var categorias = tokensDe(
      (card.getAttribute('data-categoria') || '') + ' ' +
      (card.getAttribute('data-categorias') || '') + ' ' +
      (card.getAttribute('data-tags') || '') + ' ' +
      (card.getAttribute('data-chip-alvo') || '')
    );
    if (categorias.indexOf(filtro.chip) !== -1) return true;
    /* sem categoria declarada: tenta no texto pesquisável */
    return !categorias.length &&
      normalizar(card.getAttribute('data-busca') || '').indexOf(filtro.chip) !== -1;
  }

  function aplicarFiltro() {
    var cards = $$('[data-busca], .servico-card[data-palavras]');
    var visiveis = 0;
    cards.forEach(function (card) {
      var mostrarCard = cardCasaBusca(card) && cardCasaChip(card);
      card.hidden = !mostrarCard;
      card.classList.toggle('oculto', !mostrarCard);
      card.classList.toggle('is-hidden', !mostrarCard);
      if (mostrarCard) { visiveis += 1; mostrar(card); } /* nunca volta invisível */
    });

    var vazio = $('[data-busca-vazio], #busca-vazio, .busca-vazia, #sem-resultados');
    if (vazio) {
      var semNada = cards.length > 0 && visiveis === 0;
      vazio.hidden = !semNada;
      vazio.classList.toggle('visivel', semNada);
    }
    var contagem = $('[data-busca-resultados], #contador-resultados');
    if (contagem) {
      contagem.textContent = (!filtro.termo && filtro.chip === 'todos')
        ? ''
        : (visiveis === 1 ? '1 resultado' : visiveis + ' resultados');
    }
    var limpar = $('[data-busca-limpar], #limpar-busca');
    if (limpar) limpar.hidden = !filtro.termo;

    doc.dispatchEvent(new win.CustomEvent('webwild:filtro', {
      detail: { termo: filtro.termo, chip: filtro.chip, visiveis: visiveis, total: cards.length }
    }));
    return visiveis;
  }

  function initBusca() {
    var input = $('[data-busca-input], #busca, input[type="search"]');
    var cards = $$('[data-busca], .servico-card[data-palavras]');
    if (!input && !cards.length) return;

    /* Estado vazio é funcionalidade, não enfeite: se o HTML não
       trouxe, o JS cria um simples logo depois do último card. */
    if (cards.length && !$('[data-busca-vazio], #busca-vazio, .busca-vazia, #sem-resultados')) {
      var vazio = doc.createElement('div');
      vazio.className = 'busca-vazia';
      vazio.setAttribute('data-busca-vazio', '');
      vazio.setAttribute('role', 'status');
      vazio.hidden = true;
      vazio.innerHTML = '<p>Nenhum resultado para essa busca.</p>' +
        '<button type="button" data-busca-limpar>Limpar busca</button>';
      var pai = cards[cards.length - 1].parentNode;
      if (pai) pai.appendChild(vazio);
    }

    if (input) {
      var form = input.closest ? input.closest('form') : null;
      if (form) form.addEventListener('submit', function (e) {
        e.preventDefault();
        aplicarFiltro();
        /* no mobile o resultado fica longe do hero: "Buscar" tem que levar até ele */
        var destino = $('#servicos');
        if (destino) {
          var cabecalho = $('.topo, [data-header]');
          var desconto = cabecalho ? cabecalho.offsetHeight + 12 : 0;
          var topo = Math.max(destino.getBoundingClientRect().top +
            (win.scrollY || 0) - desconto, 0);
          if (input.blur) input.blur(); /* fecha o teclado antes de rolar */
          win.scrollTo({ top: topo, behavior: reduzido ? 'auto' : 'smooth' });
        }
      });
      input.addEventListener('input', function () {
        filtro.termo = normalizar(input.value);
        aplicarFiltro();
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && input.value) {
          input.value = '';
          filtro.termo = '';
          aplicarFiltro();
        }
      });
    }
    /* Delegação: pega também o botão criado acima. */
    doc.addEventListener('click', function (e) {
      var alvo = e.target.closest ? e.target.closest('[data-busca-limpar], #limpar-busca, #limpar-busca-2') : null;
      if (!alvo) return;
      filtro.termo = '';
      filtro.chip = 'todos';
      /* só devolve o foco se o botão clicado é o da própria busca;
         o "Limpar busca" do estado vazio fica longe do hero e focar
         o input jogaria a tela de volta pro topo */
      if (input) {
        input.value = '';
        if (alvo.id === 'limpar-busca' || alvo.hasAttribute('data-busca-limpar')) input.focus();
      }
      marcarChipAtivo();
      aplicarFiltro();
    });
    aplicarFiltro();
  }

  function limparTermoBusca() {
    filtro.termo = '';
    var input = $('[data-busca-input], #busca, input[type="search"]');
    if (input) input.value = '';
  }
  function marcarChipAtivo() {
    $$('[data-chip], [data-filtro]').forEach(function (chip) {
      var ativo = normalizar(chip.getAttribute('data-chip') || chip.getAttribute('data-filtro')) === filtro.chip;
      chip.classList.toggle('ativo', ativo);
      chip.classList.toggle('chip-ativo', ativo);
      chip.classList.toggle('is-active', ativo);
      chip.setAttribute('aria-pressed', ativo ? 'true' : 'false');
    });
  }
  function initChips() {
    var chips = $$('[data-chip], [data-filtro]');
    if (!chips.length) return;
    /* chip já marcado no HTML manda no estado inicial */
    var inicial = chips.filter(function (c) {
      return c.classList.contains('ativo') || c.classList.contains('chip-ativo') || c.classList.contains('is-active');
    })[0];
    if (inicial) filtro.chip = normalizar(inicial.getAttribute('data-chip') || inicial.getAttribute('data-filtro')) || 'todos';
    marcarChipAtivo();
    aplicarFiltro();

    $$('[data-filtro-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        filtro.chip = normalizar(link.getAttribute('data-filtro-link')) || 'todos';
        limparTermoBusca();
        marcarChipAtivo();
        aplicarFiltro();
      });
    });

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var valor = normalizar(chip.getAttribute('data-chip') || chip.getAttribute('data-filtro')) || 'todos';
        /* tocar de novo no chip ativo volta para "todos" */
        filtro.chip = (valor === filtro.chip && valor !== 'todos') ? 'todos' : valor;
        limparTermoBusca();
        marcarChipAtivo();
        aplicarFiltro();
        /* a grade fica ACIMA dos chips e encolhe ao filtrar (a página
           pula): sem rolar até ela, no mobile o toque parece não fazer nada */
        var grade = $('#servicos');
        if (grade) {
          var cabecalho = $('.topo, [data-header]');
          var desconto = cabecalho ? cabecalho.offsetHeight + 12 : 0;
          win.scrollTo({
            top: Math.max(grade.getBoundingClientRect().top +
              (win.scrollY || 0) - desconto, 0),
            behavior: reduzido ? 'auto' : 'smooth'
          });
        }
      });
    });
  }

  /* ============================================================
     3) CARROSSEL — setas, arrastar (mouse/caneta; no toque vale
        a rolagem nativa), progresso, pontos e contador.
        O trilho é quem rola (scroll-snap do CSS continua valendo).
     ============================================================ */
  function initCarrossel(raiz) {
    var trilho = $('[data-carrossel-trilho], .carrossel-trilho, .carousel-track', raiz) ||
      raiz;
    var anterior = $('[data-carrossel-anterior], [data-carrossel-prev], .carrossel-anterior', raiz) || $('#carrossel-anterior');
    var proximo = $('[data-carrossel-proximo], [data-carrossel-next], .carrossel-proximo', raiz) || $('#carrossel-proximo');
    var progresso = $('[data-carrossel-progresso], .carrossel-progresso', raiz);
    var barra = progresso
      ? ($('[data-carrossel-barra], .carrossel-barra', progresso) || progresso)
      : null;
    var contador = $('[data-carrossel-contador]', raiz);
    var pontosBox = $('[data-carrossel-pontos]', raiz);

    function itens() {
      var marcados = $$('[data-carrossel-item]', trilho)
        .filter(function (el) { return !el.hidden; });
      if (marcados.length) return marcados;
      return Array.prototype.slice.call(trilho.children)
        .filter(function (el) { return !el.hidden; });
    }
    function passo() {
      var lista = itens();
      if (lista.length > 1) {
        var d = lista[1].offsetLeft - lista[0].offsetLeft;
        if (d > 0) return d;
      }
      return lista.length ? lista[0].offsetWidth : trilho.clientWidth;
    }
    function maximo() { return Math.max(trilho.scrollWidth - trilho.clientWidth, 0); }
    function indiceAtual() {
      var p = passo();
      if (!p) return 0;
      return limitar(Math.round(trilho.scrollLeft / p), 0, Math.max(itens().length - 1, 0));
    }
    function irPara(indice) {
      var lista = itens();
      if (!lista.length) return;
      var alvo = lista[limitar(indice, 0, lista.length - 1)];
      trilho.scrollTo({
        left: alvo.offsetLeft - (trilho.firstElementChild ? trilho.firstElementChild.offsetLeft : 0),
        behavior: reduzido ? 'auto' : 'smooth'
      });
    }
    function mover(direcao) {
      trilho.scrollBy({
        left: direcao * passo(),
        behavior: reduzido ? 'auto' : 'smooth'
      });
    }

    var pontos = [];
    function montarPontos() {
      if (!pontosBox) return;
      pontosBox.innerHTML = '';
      pontos = itens().map(function (_, i) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'carrossel-ponto';
        b.setAttribute('aria-label', 'Ir para o item ' + (i + 1));
        b.addEventListener('click', function () { irPara(i); });
        pontosBox.appendChild(b);
        return b;
      });
    }

    var agendado = false;
    function atualizar() {
      agendado = false;
      var max = maximo();
      var fracao = max > 0 ? limitar(trilho.scrollLeft / max, 0, 1) : 1;
      if (barra) {
        if (barra.tagName === 'PROGRESS') { barra.max = 100; barra.value = fracao * 100; }
        else {
          barra.style.transformOrigin = 'left center';
          barra.style.transform = 'scaleX(' + fracao + ')';
          barra.style.width = '100%';
        }
        barra.setAttribute('aria-valuenow', String(Math.round(fracao * 100)));
      }
      var semRolagem = max <= 2;
      [[anterior, trilho.scrollLeft <= 2], [proximo, trilho.scrollLeft >= max - 2]]
        .forEach(function (par) {
          var btn = par[0];
          if (!btn) return;
          var desativado = semRolagem || par[1];
          btn.disabled = desativado;
          btn.setAttribute('aria-disabled', desativado ? 'true' : 'false');
          btn.classList.toggle('desabilitado', desativado);
        });
      var idx = indiceAtual();
      if (contador) contador.textContent = (idx + 1) + ' / ' + Math.max(itens().length, 1);
      pontos.forEach(function (p, i) {
        p.classList.toggle('ativo', i === idx);
        if (i === idx) p.setAttribute('aria-current', 'true');
        else p.removeAttribute('aria-current');
      });
    }
    function agendar() {
      if (!agendado) { agendado = true; win.requestAnimationFrame(atualizar); }
    }

    if (anterior) anterior.addEventListener('click', function () { mover(-1); });
    if (proximo) proximo.addEventListener('click', function () { mover(1); });
    trilho.addEventListener('scroll', agendar, { passive: true });
    win.addEventListener('resize', agendar);

    if (!trilho.hasAttribute('tabindex')) trilho.setAttribute('tabindex', '0');
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });

    /* Arrastar com mouse/caneta. No toque, a rolagem nativa já
       faz o trabalho — interferir só atrapalharia o snap. */
    var arrastando = false, inicioX = 0, inicioScroll = 0, moveu = 0;
    trilho.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      arrastando = true; moveu = 0;
      inicioX = e.clientX; inicioScroll = trilho.scrollLeft;
      trilho.classList.add('arrastando');
    });
    trilho.addEventListener('pointermove', function (e) {
      if (!arrastando) return;
      var dx = e.clientX - inicioX;
      moveu = Math.max(moveu, Math.abs(dx));
      if (moveu > 4) {
        trilho.scrollLeft = inicioScroll - dx;
        e.preventDefault();
      }
    });
    function soltar() {
      if (!arrastando) return;
      arrastando = false;
      trilho.classList.remove('arrastando');
      agendar();
    }
    trilho.addEventListener('pointerup', soltar);
    trilho.addEventListener('pointercancel', soltar);
    trilho.addEventListener('pointerleave', soltar);
    /* clique depois de arrastar não abre o card */
    trilho.addEventListener('click', function (e) {
      if (moveu > 6) { e.preventDefault(); e.stopPropagation(); moveu = 0; }
    }, true);
    trilho.addEventListener('dragstart', function (e) { e.preventDefault(); });

    /* filtro escondeu/mostrou cards: refaz pontos e progresso */
    doc.addEventListener('webwild:filtro', function () {
      montarPontos();
      trilho.scrollLeft = 0;
      agendar();
    });

    montarPontos();
    atualizar();
  }
  function initCarrosseis() {
    $$('[data-carrossel], .carrossel').forEach(initCarrossel);
  }

  /* ============================================================
     4) CONTADORES — sobem ao entrar na tela, uma vez só.
     ============================================================ */
  function formatarNumero(valor, decimais) {
    try {
      return valor.toLocaleString('pt-BR', {
        minimumFractionDigits: decimais, maximumFractionDigits: decimais
      });
    } catch (e) { return valor.toFixed(decimais).replace('.', ','); }
  }
  function rodarContador(el) {
    var alvo = parseFloat(String(
      el.getAttribute('data-contador') || el.getAttribute('data-count') ||
      el.textContent || '0').replace(/[^\d.,-]/g, '').replace(',', '.'));
    if (isNaN(alvo)) return;
    var inicio = parseFloat(el.getAttribute('data-contador-inicio') || '0') || 0;
    var duracao = parseInt(el.getAttribute('data-contador-duracao'), 10) || 1400;
    var decimais = parseInt(el.getAttribute('data-contador-decimais'), 10) || 0;
    var prefixo = el.getAttribute('data-contador-prefixo') || '';
    var sufixo = el.getAttribute('data-contador-sufixo') || '';
    function escrever(v) { el.textContent = prefixo + formatarNumero(v, decimais) + sufixo; }

    if (reduzido || duracao <= 0) { escrever(alvo); return; }
    var comeco = null;
    function quadro(agora) {
      if (comeco === null) comeco = agora;
      var t = limitar((agora - comeco) / duracao, 0, 1);
      var suave = 1 - Math.pow(1 - t, 3); /* easeOutCubic */
      escrever(inicio + (alvo - inicio) * suave);
      if (t < 1) win.requestAnimationFrame(quadro);
      else escrever(alvo);
    }
    win.requestAnimationFrame(quadro);
  }
  function initContadores() {
    var els = $$('[data-contador], [data-count], .contador');
    if (!els.length) return;
    if (reduzido || !temIO) { els.forEach(rodarContador); return; }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        rodarContador(entrada.target);
        obs.unobserve(entrada.target);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ============================================================
     5) FAQ ACORDEÃO — um aberto por vez, com altura animada.
        Aceita <details> (legado) e botão+painel.
     ============================================================ */
  function animarAltura(el, de, para, aoFim) {
    if (reduzido || !el.animate) { aoFim(); return; }
    el.style.overflow = 'hidden';
    var anim = el.animate(
      [{ height: de + 'px' }, { height: para + 'px' }],
      { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    function fim() { el.style.height = ''; el.style.overflow = ''; aoFim(); }
    anim.onfinish = fim;
    anim.oncancel = fim;
  }
  function initFaqDetails(itens) {
    function alternar(item, abrir) {
      var summary = $('summary', item);
      if (summary) summary.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      item.classList.toggle('aberto', abrir);
      if (!summary) { item.open = abrir; return; }
      var de = item.offsetHeight;
      if (abrir) item.open = true;
      var para = abrir ? item.scrollHeight : summary.offsetHeight;
      animarAltura(item, de, para, function () { if (!abrir) item.open = false; });
    }
    itens.forEach(function (item) {
      var summary = $('summary', item);
      if (!summary) return;
      summary.setAttribute('aria-expanded', item.open ? 'true' : 'false');
      summary.addEventListener('click', function (e) {
        e.preventDefault();
        var abrir = !item.open;
        itens.forEach(function (outro) {
          if (outro !== item && outro.open) alternar(outro, false);
        });
        alternar(item, abrir);
      });
    });
  }
  function initFaqBotoes(botoes) {
    function painelDe(btn) {
      var id = btn.getAttribute('aria-controls');
      if (id) { var p = doc.getElementById(id); if (p) return p; }
      var caixa = btn.closest ? btn.closest('[data-faq-item], .faq-item, li, div') : null;
      return (caixa && $('[data-faq-painel], .faq-resposta', caixa)) ||
        (btn.nextElementSibling || null);
    }
    function definir(btn, abrir) {
      var painel = painelDe(btn);
      btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      btn.classList.toggle('aberto', abrir);
      btn.classList.toggle('is-open', abrir);
      if (!painel) return;
      var caixa = btn.closest ? btn.closest('[data-faq-item], .faq-item') : null;
      if (caixa) caixa.classList.toggle('aberto', abrir);
      if (abrir) {
        painel.hidden = false;
        animarAltura(painel, 0, painel.scrollHeight, function () {});
      } else {
        animarAltura(painel, painel.offsetHeight, 0, function () { painel.hidden = true; });
      }
    }
    botoes.forEach(function (btn) {
      var painel = painelDe(btn);
      var aberto = btn.getAttribute('aria-expanded') === 'true' ||
        (painel && !painel.hidden && btn.classList.contains('aberto'));
      if (painel && !aberto) painel.hidden = true;
      btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      btn.addEventListener('click', function () {
        var abrir = btn.getAttribute('aria-expanded') !== 'true';
        botoes.forEach(function (outro) {
          if (outro !== btn && outro.getAttribute('aria-expanded') === 'true') {
            definir(outro, false);
          }
        });
        definir(btn, abrir);
      });
    });
  }
  function initFaq() {
    var details = $$('.faq-lista details, [data-faq] details, details.faq-item');
    if (details.length) initFaqDetails(details);
    var botoes = $$('[data-faq-botao], .faq-pergunta');
    if (botoes.length) initFaqBotoes(botoes);
  }

  /* ============================================================
     6) NAV MOBILE + LINK ATIVO POR SEÇÃO
     ============================================================ */
  function initNav() {
    var btn = $('[data-menu-botao], .menu-botao, #menu-botao');
    var nav = $('#menu-principal, [data-menu], .nav, .menu-mobile');
    var navs = $$('#menu-principal, [data-menu], .nav, .menu-mobile, ' +
      '[data-nav-mobile], .nav-mobile, .nav-inferior');

    if (btn && nav) {
      function aberto() { return nav.classList.contains('aberto'); }
      function definir(abrir) {
        nav.classList.toggle('aberto', abrir);
        nav.classList.toggle('is-open', abrir);
        btn.classList.toggle('ativo', abrir);
        btn.classList.toggle('is-active', abrir);
        doc.body.classList.toggle('menu-aberto', abrir);
        btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
        btn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
      }
      definir(false);
      btn.addEventListener('click', function () { definir(!aberto()); });
      $$('a', nav).forEach(function (a) {
        a.addEventListener('click', function () { definir(false); });
      });
      doc.addEventListener('click', function (e) {
        if (aberto() && !nav.contains(e.target) && !btn.contains(e.target)) definir(false);
      });
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && aberto()) { definir(false); btn.focus(); }
      });
      /* saiu do breakpoint mobile: fecha, senão volta aberto ao estreitar */
      var mqMenu = win.matchMedia('(max-width: 980px)');
      function aoMudar(e) { if (!e.matches) definir(false); }
      if (mqMenu.addEventListener) mqMenu.addEventListener('change', aoMudar);
      else if (mqMenu.addListener) mqMenu.addListener(aoMudar);
    }

    /* Link ativo conforme a seção no meio da tela. */
    var links = [];
    navs.forEach(function (n) {
      $$('a[href^="#"]', n).forEach(function (a) {
        if (links.indexOf(a) === -1) links.push(a);
      });
    });
    if (!links.length) return;

    function marcarAtivo(id) {
      /* por nav: uma seção que só existe no menu do topo (Categorias,
         Novidades…) não apaga o ativo da nav inferior, e vice-versa */
      var aliasInferior = {
        categorias: 'inicio', 'como-funciona': 'exemplos',
        assuntos: 'servicos', novidades: 'servicos', contato: 'servicos'
      };
      navs.forEach(function (n) {
        var alvoId = n.classList.contains('nav-inferior')
          ? (aliasInferior[id] || id) : id;
        var linksNav = $$('a[href^="#"]', n);
        var temAlvo = linksNav.some(function (a) {
          return a.getAttribute('href') === '#' + alvoId;
        });
        if (!temAlvo) return;
        linksNav.forEach(function (a) {
          var ativo = a.getAttribute('href') === '#' + alvoId;
          a.classList.toggle('ativo', ativo);
          a.classList.toggle('nav-inferior-ativo', ativo && a.classList.contains('nav-inferior-item'));
          a.classList.toggle('is-active', ativo);
          if (ativo) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }
    var secoes = [];
    links.forEach(function (a) {
      var id = (a.getAttribute('href') || '').slice(1);
      /* #inicio é o <main> inteiro: intersecta a faixa sempre e
         roubava o ativo das outras seções. O topo é tratado à parte. */
      if (id === 'inicio') return;
      var secao = id && doc.getElementById(id);
      if (secao && secoes.indexOf(secao) === -1) secoes.push(secao);
    });
    /* voltar ao topo reativa "Início" (a seção anterior só sai da
       faixa, sem evento que marque outra) */
    var agendadoTopo = false;
    win.addEventListener('scroll', function () {
      if (agendadoTopo) return;
      agendadoTopo = true;
      win.requestAnimationFrame(function () {
        agendadoTopo = false;
        if ((win.scrollY || 0) < 320) marcarAtivo('inicio');
      });
    }, { passive: true });
    if (!secoes.length) return;

    if (temIO) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) marcarAtivo(entrada.target.id);
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      secoes.forEach(function (s) { obs.observe(s); });
    } else {
      var agendado = false;
      win.addEventListener('scroll', function () {
        if (agendado) return;
        agendado = true;
        win.requestAnimationFrame(function () {
          agendado = false;
          var meio = win.scrollY + win.innerHeight * 0.45;
          var atual = secoes[0];
          secoes.forEach(function (s) {
            if (s.offsetTop <= meio) atual = s;
          });
          if (atual) marcarAtivo(atual.id);
        });
      }, { passive: true });
    }
    /* clique já marca, sem esperar a rolagem chegar */
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        marcarAtivo((a.getAttribute('href') || '').slice(1));
      });
    });
  }

  /* ============================================================
     7) MARQUEE — loop infinito. Se o CSS já anima, o JS só
        pausa (fora da tela / aba oculta / hover / reduced).
        Se o CSS não anima, o JS anima via WAAPI. Conteúdo é
        duplicado pelo JS só quando ainda não está duplicado.
     ============================================================ */
  var marquees = []; /* {area, trilho, animacao, naTela, hover} */
  function aplicarMarquees() {
    marquees.forEach(function (m) {
      var pausar = reduzido || doc.hidden || !m.naTela || m.hover;
      m.area.classList.toggle('pausado', pausar);
      if (m.animacao) {
        if (pausar) m.animacao.pause(); else m.animacao.play();
      } else {
        m.trilho.style.animationPlayState = pausar ? 'paused' : '';
      }
    });
  }
  function initMarquee() {
    var areas = $$('[data-marquee], .marquee, .faixa');
    if (!areas.length) return;

    areas.forEach(function (area) {
      var trilho = $('[data-marquee-trilho], .marquee-trilho, .faixa-trilho', area) ||
        area.firstElementChild;
      if (!trilho) return;

      /* duplicar p/ o loop de -50% fechar sem buraco */
      var filhos = Array.prototype.slice.call(trilho.children);
      var metade = Math.floor(filhos.length / 2);
      var jaDuplicado = trilho.hasAttribute('data-marquee-duplicado') ||
        (filhos.length >= 2 && filhos.length % 2 === 0 &&
          trilho.children[0].textContent === trilho.children[metade].textContent);
      if (!jaDuplicado && filhos.length) {
        filhos.forEach(function (filho) {
          var clone = filho.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('data-marquee-clone', '');
          $$('a, button', clone).forEach(function (foco) {
            foco.setAttribute('tabindex', '-1');
          });
          trilho.appendChild(clone);
        });
        trilho.setAttribute('data-marquee-duplicado', '');
      }

      /* velocidade constante em px/s, independente do conteúdo */
      var velocidade = parseFloat(area.getAttribute('data-marquee-velocidade')) || 60;
      var largura = trilho.scrollWidth / 2;
      var duracao = largura > 0 ? Math.max(largura / velocidade, 4) : 30;
      trilho.style.setProperty('--marquee-duracao', duracao + 's');

      var entrada = { area: area, trilho: trilho, animacao: null, naTela: true, hover: false };
      var cssAnima = false;
      try {
        cssAnima = win.getComputedStyle(trilho).animationName !== 'none';
      } catch (e) { cssAnima = false; }
      if (!cssAnima && trilho.animate && !reduzido) {
        entrada.animacao = trilho.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }],
          { duration: duracao * 1000, iterations: Infinity, easing: 'linear' }
        );
      }
      marquees.push(entrada);

      area.addEventListener('pointerenter', function () {
        entrada.hover = true; aplicarMarquees();
      });
      area.addEventListener('pointerleave', function () {
        entrada.hover = false; aplicarMarquees();
      });
      area.addEventListener('focusin', function () {
        entrada.hover = true; aplicarMarquees();
      });
      area.addEventListener('focusout', function () {
        entrada.hover = false; aplicarMarquees();
      });
    });

    if (temIO) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          marquees.forEach(function (m) {
            if (m.area === entrada.target) m.naTela = entrada.isIntersecting;
          });
        });
        aplicarMarquees();
      }, { rootMargin: '80px 0px' });
      marquees.forEach(function (m) { obs.observe(m.area); });
    }
    doc.addEventListener('visibilitychange', aplicarMarquees);
    aplicarMarquees();
  }

  /* ============================================================
     8) TILT LEVE NOS CARDS — só mouse, máx. ~6°, sem brigar
        com o reveal (espera .visivel) nem com o arrastar do
        carrossel (cards dentro dele ficam de fora).
     ============================================================ */
  function initTilt() {
    if (reduzido || !mqMouse.matches) return;
    var cards = $$('[data-tilt], .card-tilt, .servico, .projeto')
      .filter(function (card) {
        return !(card.closest && card.closest('[data-carrossel], .carrossel'));
      });
    cards.forEach(function (card) {
      var maximo = parseFloat(card.getAttribute('data-tilt-max')) || 6;
      var agendado = false, ultimoEvento = null;
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (card.classList.contains('reveal') && !card.classList.contains('visivel')) return;
        ultimoEvento = e;
        if (agendado) return;
        agendado = true;
        win.requestAnimationFrame(function () {
          agendado = false;
          if (!ultimoEvento) return;
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var x = (ultimoEvento.clientX - r.left) / r.width - 0.5;
          var y = (ultimoEvento.clientY - r.top) / r.height - 0.5;
          card.style.transition = 'transform .15s ease-out';
          card.style.transform =
            'perspective(900px) rotateX(' + (-y * maximo).toFixed(2) + 'deg)' +
            ' rotateY(' + (x * maximo).toFixed(2) + 'deg) translateY(-3px)';
        });
      });
      card.addEventListener('pointerleave', function () {
        ultimoEvento = null;
        card.style.transition = 'transform .45s cubic-bezier(0.22, 1, 0.36, 1)';
        card.style.transform = '';
        win.setTimeout(function () { card.style.transition = ''; }, 480);
      });
    });
  }

  /* ============================================================
     9) EXTRAS DO SITE ATUAL — header rolado, âncoras com
        desconto do header + foco, ano do rodapé.
     ============================================================ */
  function initExtras() {
    var ano = $('#ano, #ano-atual');
    if (ano) ano.textContent = String(new Date().getFullYear());

    var header = $('.topo, [data-header]');
    if (header) {
      var agendado = false;
      function atualizar() {
        agendado = false;
        header.classList.toggle('rolado', (win.scrollY || 0) > 10);
      }
      win.addEventListener('scroll', function () {
        if (!agendado) { agendado = true; win.requestAnimationFrame(atualizar); }
      }, { passive: true });
      atualizar();
    }

    var formCta = $('#form-cta');
    if (formCta) {
      formCta.addEventListener('submit', function (e) {
        e.preventDefault();
        var segmento = ($('#cta-segmento') || {}).value || '';
        var formatoEl = $('#cta-formato');
        var formato = formatoEl && formatoEl.options[formatoEl.selectedIndex]
          ? formatoEl.options[formatoEl.selectedIndex].text : '';
        var mensagem = 'Oi, Web Wild! ' +
          (segmento.trim() ? 'Meu negócio é ' + segmento.trim() + '. ' : '') +
          'Procuro: ' + formato + '. Pode me passar o valor?';
        var nota = $('.cta-nota', formCta);
        function abrir(aviso) {
          if (nota && aviso) nota.textContent = aviso;
          win.open('https://ig.me/m/webwild.com.br', '_blank', 'noopener');
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(mensagem).then(function () {
            abrir('Mensagem copiada — é só colar no direct da @webwild.com.br.');
          }, function () {
            abrir('Abre o direct e conta pra gente: ' + mensagem);
          });
        } else {
          abrir('Abre o direct e conta pra gente: ' + mensagem);
        }
      });
    }

    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (!href || href.length < 2) return;
        var destino = null;
        try { destino = doc.querySelector(href); } catch (erro) { destino = null; }
        if (!destino) return;
        e.preventDefault();
        var desconto = header ? header.offsetHeight + 12 : 0;
        var topo = Math.max(
          destino.getBoundingClientRect().top + (win.scrollY || 0) - desconto, 0);
        win.scrollTo({ top: topo, behavior: reduzido ? 'auto' : 'smooth' });
        if (win.history && history.pushState) history.pushState(null, '', href);
        win.setTimeout(function () {
          if (Math.abs((win.scrollY || 0) - topo) > 6) return; /* rolagem interrompida */
          if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
          destino.focus({ preventScroll: true });
        }, reduzido ? 0 : 650);
      });
    });
  }

  /* ---------- inicialização ---------- */
  function init() {
    doc.documentElement.classList.add('js');
    if (reduzido) doc.documentElement.classList.add('reduzir-movimento');

    seguro('reveal', initReveal);          /* conteúdo primeiro */
    seguro('busca', initBusca);
    seguro('chips', initChips);
    seguro('carrossel', initCarrosseis);
    seguro('contadores', initContadores);
    seguro('faq', initFaq);
    seguro('nav', initNav);
    seguro('marquee', initMarquee);
    seguro('tilt', initTilt);
    seguro('extras', initExtras);

    /* Ligou "reduzir movimento" com a página aberta: para tudo
       e garante o conteúdo visível, sem transform preso. */
    function aoReduzir(e) {
      if (!e.matches) return;
      reduzido = true;
      doc.documentElement.classList.add('reduzir-movimento');
      revelarTudo();
      marquees.forEach(function (m) {
        if (m.animacao) { m.animacao.cancel(); m.animacao = null; }
        m.trilho.style.transform = '';
      });
      aplicarMarquees();
      $$('[data-tilt], .card-tilt, .servico, .projeto').forEach(function (card) {
        card.style.transform = '';
        card.style.transition = '';
      });
      $$('[data-contador], [data-count]').forEach(rodarContador);
    }
    if (mqReduzido.addEventListener) mqReduzido.addEventListener('change', aoReduzir);
    else if (mqReduzido.addListener) mqReduzido.addListener(aoReduzir);
  }

  /* API mínima p/ integração/testes, sem expor o resto. */
  win.WebWild = {
    revelarTudo: revelarTudo,
    aplicarFiltro: aplicarFiltro,
    filtro: filtro
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
