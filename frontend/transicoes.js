(() => {
    let origem = null;
    let limparAtual = null;

    document.addEventListener("click", (event) => {
        const link = event.target.closest?.('a[href^="#"]');

        if (
            !link ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            (link.target && link.target !== "_self")
        ) return;

        if (link.hash === (location.hash || "#inicio")) return;

        const caixa = link.getBoundingClientRect();

        origem = {
            hash: link.hash,
            x: event.detail === 0
                ? caixa.left + caixa.width / 2
                : event.clientX,
            y: event.detail === 0
                ? caixa.top + caixa.height / 2
                : event.clientY,
            instante: performance.now()
        };

    }, true);

    window.transicionarNavegacao = function (atualizarTela) {
        const clique = origem;
        origem = null;

        limparAtual?.();

        atualizarTela();

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) return;

        const tela =
            document.querySelector("#app:not([hidden])") ||
            document.querySelector("#inicio:not([hidden])");

        if (!tela) return;

        const largura = window.innerWidth;
        const altura = window.innerHeight;

        const usarClique =
            clique &&
            clique.hash === location.hash &&
            performance.now() - clique.instante < 2000;

        const x = usarClique
            ? Math.max(0, Math.min(largura, clique.x))
            : largura / 2;

        const y = usarClique
            ? Math.max(0, Math.min(altura, clique.y))
            : altura / 2;

        const raio = Math.hypot(
            Math.max(x, largura - x),
            Math.max(y, altura - y)
        ) + 4;

        const caixa = tela.getBoundingClientRect();

        tela.style.setProperty(
            "--toque-x", `${x - caixa.left}px`
        );

        tela.style.setProperty(
            "--toque-y", `${y - caixa.top}px`
        );

        tela.style.setProperty(
            "--toque-raio", `${raio}px`
        );

        tela.classList.remove("librix-revelar");

        void tela.offsetWidth;

        tela.classList.add("librix-revelar");

        function limpar() {
            clearTimeout(temporizador);

            tela.removeEventListener("animationend", terminar);
            tela.classList.remove("librix-revelar");

            tela.style.removeProperty("--toque-x");
            tela.style.removeProperty("--toque-y");
            tela.style.removeProperty("--toque-raio");

            if (limparAtual === limpar) {
                limparAtual = null;
            }
        }

        function terminar(event) {
            if (
                event.target === tela &&
                event.animationName === "librix-revelar"
            ) {
                limpar();
            }
        }

        const temporizador = setTimeout(limpar, 700);

        tela.addEventListener("animationend", terminar);
        limparAtual = limpar;
    };
})();

let tintaEmAndamento = false;

function espalharTema(botao, mudarTema) {
  if (tintaEmAndamento) return;

  if (
    !document.startViewTransition ||
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    mudarTema();
    return;
  }

  const raiz = document.documentElement;
  const area = botao.getBoundingClientRect();

  const x = area.left + area.width / 2;
  const y = area.top + area.height / 2;

  const raio = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  ) + 2;

  raiz.style.setProperty("--tinta-x", `${x}px`);
  raiz.style.setProperty("--tinta-y", `${y}px`);
  raiz.style.setProperty("--tinta-raio", `${raio}px`);

  tintaEmAndamento = true;
  raiz.classList.add("librix-tinta-tema");

  function limpar() {
    raiz.classList.remove("librix-tinta-tema");
    tintaEmAndamento = false;
  }

  try {
    const transicao = document.startViewTransition(
      mudarTema
    );

    transicao.ready.catch(() => {});
    transicao.finished.catch(() => {}).finally(limpar);
  } catch (erro) {
    limpar();
    mudarTema();
  }
}

let limparRoletaPainel = () => {};

function iniciarRoletaPainel(vista) {
  limparRoletaPainel();

  if (
    vista !== "painel" ||
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) return;

  const limpezas = [];

  const timer = setTimeout(() => {
    document.querySelectorAll(
      "#painel .dashboard-card h3"
    ).forEach((numero, indice) => {

      let wrapper;
      let timerFinal;
      let animado = false;

      function finalizar() {
        clearTimeout(timerFinal);
        observador.disconnect();

        numero.classList.remove(
          "librix-roleta-oculto"
        );

        if (wrapper?.isConnected) {
          wrapper.replaceWith(numero);
        }
      }

      function girar() {
        const valor = numero.textContent.trim();

        if (animado || !/^\d+$/.test(valor)) {
          return;
        }

        animado = true;

        const estilo = getComputedStyle(numero);

        wrapper = document.createElement("div");
        wrapper.className = "librix-roleta-wrap";

        const camada = document.createElement("div");

        camada.className = "librix-roleta-camada";
        camada.setAttribute("aria-hidden", "true");

        camada.style.fontSize = estilo.fontSize;
        camada.style.fontWeight = estilo.fontWeight;
        camada.style.lineHeight = estilo.lineHeight;

        camada.style.color =
          estilo.color === "rgba(0, 0, 0, 0)"
            ? "var(--title)"
            : estilo.color;

        [...valor].forEach((digito, posicao) => {
          const coluna = document.createElement("div");

          coluna.className = "librix-roleta-digito";

          coluna.style.animationDelay =
            `${indice * 35 + posicao * 60}ms`;

          for (let i = 0; i < 21; i++) {
            const item = document.createElement("div");

            item.textContent =
              (Number(digito) + i) % 10;

            coluna.append(item);
          }

          camada.append(coluna);
        });

        numero.before(wrapper);

        wrapper.append(numero, camada);

        numero.classList.add(
          "librix-roleta-oculto"
        );

        timerFinal = setTimeout(
          finalizar,
          1750 + indice * 35 + valor.length * 60
        );
      }

      const observador = new MutationObserver(() => {
        if (animado) {
          finalizar();
        } else {
          girar();
        }
      });

      observador.observe(numero, {
        childList: true,
        characterData: true,
        subtree: true
      });

      limpezas.push(finalizar);

      girar();
    });
  }, 300);

  limparRoletaPainel = () => {
    clearTimeout(timer);
    limpezas.forEach(limpar => limpar());
  };
}

let contadorAcoesLibrix = 0;

function prepararAcoesDeslizantes(linha) {
  const colunaAcoes = linha.lastElementChild;

  if (!colunaAcoes || linha.cells.length < 2) {
    return;
  }

  const botoes = Array.from(
    colunaAcoes.querySelectorAll("button")
  );

  if (!botoes.length) return;

  linha.classList.add("librix-linha-revelavel");

  // Agrupa o conteúdo de cada célula.
  Array.from(linha.cells)
    .slice(0, -1)
    .forEach(coluna => {
      const dado = document.createElement("div");

      dado.className = "librix-dado-linha";

      dado.append(...coluna.childNodes);
      coluna.append(dado);
    });

  // Cria o compartimento das ações.
  const trilho = document.createElement("div");
  trilho.className = "librix-acoes-trilho";

  const conteudo = document.createElement("div");
  conteudo.className = "librix-acoes-conteudo";

  conteudo.id = `librix-acoes-${++contadorAcoesLibrix}`;
  conteudo.inert = true;

  // Reaproveita os botões originais.
  conteudo.append(...botoes);

  const toggle = document.createElement("button");

  toggle.type = "button";
  toggle.className = "librix-acoes-toggle";
  toggle.textContent = "⋯";

  toggle.setAttribute("aria-label", "Mostrar ações");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", conteudo.id);

  trilho.append(conteudo, toggle);
  colunaAcoes.append(trilho);

  function definirAcoes(aberto) {
    if (aberto) {
      linha.parentElement
        ?.querySelectorAll(".librix-linha-aberta")
        .forEach(outraLinha => {
          if (outraLinha !== linha) {
            outraLinha.querySelector(
              ".librix-acoes-toggle"
            )?.click();
          }
        });
    }

    if (!aberto && conteudo.contains(document.activeElement)) {
      toggle.focus();
    }

    linha.classList.toggle(
      "librix-linha-aberta",
      aberto
    );

    conteudo.inert = !aberto;

    toggle.setAttribute(
      "aria-expanded",
      String(aberto)
    );

    toggle.setAttribute(
      "aria-label",
      aberto ? "Ocultar ações" : "Mostrar ações"
    );

    toggle.textContent = aberto ? "›" : "⋯";
  }

  toggle.addEventListener("click", () => {
    definirAcoes(
      !linha.classList.contains("librix-linha-aberta")
    );
  });

  linha.addEventListener("click", evento => {
    if (evento.target.closest(
      "button, a, input, select, label"
    )) return;

    if (window.getSelection()?.toString()) return;

    definirAcoes(
      !linha.classList.contains("librix-linha-aberta")
    );
  });

  linha.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
      definirAcoes(false);
      toggle.focus();
    }
  });
}

/* ETAPA 14 — FOLD AND REMOVE */

async function animarExclusaoLinha(idTabela, idRegistro) {
  const tabela = document.getElementById(idTabela);

  if (!tabela) return;

  const linhas = Array.from(tabela.rows);

  const linha = linhas.find(item =>
    item.cells[0]?.textContent.trim() ===
    String(idRegistro)
  );

  if (!linha) return;

  if (
    !linha.animate ||
    !linha.getClientRects().length ||
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    linha.remove();
    return;
  }

  linha.inert = true;

  try {
    // Primeira fase: dobrar a linha.
    await linha.animate(
      [
       {
  transform: "perspective(900px) rotateY(0deg) scaleX(1)",
  transformOrigin: "right center",
  opacity: 1
},
{
  transform: "perspective(900px) rotateY(-90deg) scaleX(0.05)",
  transformOrigin: "right center",
  opacity: 0
}
      ],
      {
        duration: 420,
        easing: "ease-in-out",
        fill: "forwards"
      }
    ).finished;

    if (!linha.isConnected) return;

    // Guarda a posição das linhas inferiores.
    const restantes = Array.from(tabela.rows)
      .slice(Array.from(tabela.rows).indexOf(linha) + 1);

    const posicoes = restantes.map(item =>
      item.getBoundingClientRect().top
    );

    linha.remove();

    // Segunda fase: fechar o espaço vazio.
    const animacoes = restantes.map((item, indice) => {
      const diferenca =
        posicoes[indice] -
        item.getBoundingClientRect().top;

      return item.animate(
        [
          {
            transform: `translateY(${diferenca}px)`
          },
          {
            transform: "translateY(0)"
          }
        ],
        {
          duration: 320,
          easing: "cubic-bezier(0.2, 0.6, 0.3, 1)"
        }
      ).finished.catch(() => {});
    });

    await Promise.all(animacoes);

  } catch (erro) {
    // Uma falha na animação não impede
    // a atualização normal da tabela.
    linha.remove();
  }
}