/* ==========================================================
   DADOS DOS LIVROS
   - Para usar uma capa real, adicione o campo "imagem": "img/capa.jpg"
   - c1 / c2: cores da capa (quando não há imagem)
   - fundo: cor do palco atrás do livro no card
   ========================================================== */

const API_URL = window.location.origin;

let livros = [];

let categorias = ["Todos"];
const LIVROS_POR_PAGINA = 9;
let paginaAtual = 1;
/* ==========================================================
   TEMA CLARO / ESCURO
   ========================================================== */
const root = document.documentElement;
const THEME_KEY = "folhas-tema";

function aplicarTema(tema) {
  root.setAttribute("data-theme", tema);
  try {
    localStorage.setItem(THEME_KEY, tema);
  } catch (e) {
    /* ignora */
  }
}

(function iniciarTema() {
  let salvo = null;
  try {
    salvo = localStorage.getItem(THEME_KEY);
  } catch (e) {
    /* ignora */
  }
  root.dataset.theme = salvo === "light" ? "light" : "dark";
})();

document.addEventListener("DOMContentLoaded", async () => {
const botaoTema = document.getElementById("themeToggle");

function sincronizarTema() {
    botaoTema.setAttribute(
        "aria-checked",
        String(root.getAttribute("data-theme") === "dark")
    );
}

sincronizarTema();

botaoTema.addEventListener("click", () => {
  espalharTema(botaoTema, () => {
    aplicarTema(
      root.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark"
    );

    sincronizarTema();

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) return;

    botaoTema.classList.remove("tema-animando");

    void botaoTema.offsetWidth;

    botaoTema.classList.add("tema-animando");
  });
});

botaoTema.addEventListener("animationend", (event) => {

    if (event.animationName === "librix-switch-squash") {
        botaoTema.classList.remove("tema-animando");
    }

});
  testarConexaoAPI();
  const app = document.getElementById("app");
  const menuToggle = document.getElementById("menuToggle");
  const menuLateral = document.getElementById("menuLateral");

const menuEmCelular = window.matchMedia(
  "(max-width: 990px)"
);

function definirMenu(aberto) {
  const celular = menuEmCelular.matches;

  if (
    celular &&
    !aberto &&
    menuLateral.contains(document.activeElement)
  ) {
    menuToggle.focus();
  }

  app.classList.toggle("menu-aberto", aberto);

  menuLateral.inert = celular && !aberto;

  menuToggle.setAttribute(
    "aria-expanded",
    String(aberto)
  );

  menuToggle.setAttribute(
    "aria-label",
    aberto ? "Recolher menu" : "Expandir menu"
  );

  menuToggle.querySelector("use").setAttribute(
    "href",
    celular
      ? aberto
        ? "#i-x"
        : "#i-menu"
      : "#i-chevron-down"
  );
}

menuEmCelular.addEventListener("change", () => {
  definirMenu(
    app.classList.contains("menu-aberto")
  );
});

  function fecharMenu() {
    definirMenu(false);
  }

  menuToggle.addEventListener("click", () => {
    definirMenu(!app.classList.contains("menu-aberto"));
  });

  menuLateral.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", fecharMenu);
  });

  window.addEventListener("hashchange", fecharMenu);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && app.classList.contains("menu-aberto")
        && !document.querySelector("dialog[open]")) {
      fecharMenu();
      menuToggle.focus();
    }
  });

  definirMenu(false);
await prepararAcesso();
iniciarInterface();
  const atualizarFiltros = () => {
    const categoriaAtiva = document.querySelector("#tabs .tab.active");

    filtrar(categoriaAtiva?.dataset.cat || "Todos");
  };

  document
    .getElementById("pesquisaLivro")
    .addEventListener("input", atualizarFiltros);

  document
    .getElementById("filtroDisponibilidade")
    .addEventListener("change", atualizarFiltros);

  document
    .getElementById("ordenacaoLivros")
    .addEventListener("change", atualizarFiltros);
  document.getElementById("year").textContent = new Date().getFullYear();
  document
    .getElementById("formLeitor")
    .addEventListener("submit", enviar(cadastrarLeitor));
  document
    .getElementById("formEditarLeitor")
    .addEventListener("submit", enviar(salvarEdicaoLeitor));
  document
    .getElementById("formLivro")
    .addEventListener("submit", enviar(cadastrarLivro));
  document
    .getElementById("formEditarLivro")
    .addEventListener("submit", enviar(salvarEdicaoLivro));
  document
    .getElementById("formEmprestimo")
    .addEventListener("submit", enviar(cadastrarEmprestimo));

  document
    .getElementById("formEditarEmprestimo")
    .addEventListener("submit", enviar(salvarEdicaoEmprestimo));
});

/* ==========================================================
   LIVRO 3D (HTML reutilizável)
   ========================================================== */
function obterURLsCapas(livro) {
  const urls = [];

  if (livro.imagem) {
    try {
      const url = new URL(livro.imagem, API_URL);

      if (["http:", "https:"].includes(url.protocol)) {
        urls.push(url.href);
      }
    } catch {
      // Continua para a próxima opção.
    }
  }

  const isbn = String(livro.isbn || "").replace(/[\s-]/g, "");

  if (/^(?:\d{13}|\d{9}[\dXx])$/.test(isbn)) {
    urls.push(
      `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`,
    );
  }

  return [...new Set(urls)];
}

function carregarCapa(livro, frente) {
    if (!livro || !frente) return;

    const urls = obterURLsCapas(livro);

    function tentarCapa(indice) {
        if (indice >= urls.length) return;

        const imagem = new Image();

        imagem.alt = `Capa do livro ${livro.titulo}`;
        imagem.className = "imagem-capa";
        imagem.decoding = "async";

        imagem.onload = () => {
            if (
                imagem.naturalWidth < 20 ||
                imagem.naturalHeight < 20
            ) {
                tentarCapa(indice + 1);
                return;
            }

            frente.classList.add("capa-carregada");
            frente.replaceChildren(imagem);
        };

        imagem.onerror = () => {
            tentarCapa(indice + 1);
        };

        imagem.src = urls[indice];
    }

    tentarCapa(0);
}
  function tentarCapa(indice) {
    if (indice >= urls.length) return;

    const url = urls[indice];
    const imagem = new Image();

    imagem.onload = () => {
      if (imagem.naturalWidth < 20 || imagem.naturalHeight < 20) {
        tentarCapa(indice + 1);
        return;
      }

      frente.style.backgroundImage = `url(${JSON.stringify(url)})`;

      frente.style.backgroundSize = "contain";
      frente.style.backgroundColor = "#081425";
      frente.style.backgroundPosition = "center";
      frente.style.backgroundRepeat = "no-repeat";

      frente.replaceChildren();
    };

    imagem.onerror = () => {
      tentarCapa(indice + 1);
    };

    imagem.src = url;
  }

  tentarCapa(0);


function livroHTML(l, grande = false) {
  return `
        <div class="book ${grande ? "big" : ""}"
            style="--c1:${l.c1};--c2:${l.c2}">

            <div class="face front">
                <span class="c-author">${esc(l.autor)}</span>
                <span class="c-title">${esc(l.titulo)}</span>
                ${icon("book-open")}
            </div>

            <div class="face spine"></div>
            <div class="face pages"></div>
            <div class="face top"></div>
            <div class="face back"></div>
        </div>`;
}

/* ==========================================================
   HERO: livro em destaque que acompanha o mouse
   ========================================================== */
function montarHero(acervo = livros) {
   const area = el("heroBook");
  area.replaceChildren();
  if (!acervo.length) {
    area.textContent = "Nenhum livro cadastrado.";
    return;
  }
  const preferidos = [
    "o pequeno principe",
    "dom casmurro",
    "capitaes da areia",
  ];
  const peso = (l) =>
    (l.imagem ? 0 : obterURLsCapas(l).length ? 5 : 10) +
    ((preferidos.indexOf(normalizarTexto(l.titulo)) + 4) % 4);
  [...acervo]
    .sort((a, b) => peso(a) - peso(b))
    .slice(0, 3)
    .forEach((l) => {
      const item = document.createElement("button");
      item.type = "button";
      item.innerHTML =
        livroHTML(l) +
        "<strong>" +
        esc(l.titulo) +
        "</strong><small>" +
        esc(l.autor) +
        "</small>";
      item.onclick = () => mostrarDetalhes(
    l,
    item.querySelector(".book")
);
      area.append(item);
      carregarCapa(l, item.querySelector(".front"));
      item.onpointermove = (e) =>
        item.style.setProperty(
          "--ry",
          ((e.clientX - item.getBoundingClientRect().left) / item.offsetWidth -
            0.5) *
            30 +
            "deg",
        );
      item.onpointerleave = () => item.style.removeProperty("--ry");
    });
}
function montarAbas() {
  const abas = document.getElementById("tabs");

  const categoriaAnterior = abas.querySelector(".tab.active")?.dataset.cat;

  const categoriaAtiva = categorias.includes(categoriaAnterior)
    ? categoriaAnterior
    : "Todos";

  abas.innerHTML = categorias
    .map(
      (c) => `
            <button
                class="tab ${c === categoriaAtiva ? "active" : ""}"
                aria-pressed="${c === categoriaAtiva}"
                data-cat="${esc(c)}">
                ${esc(c)}
            </button>
        `,
    )
    .join("");

  abas.onclick = (e) => {
    const botao = e.target.closest(".tab");

    if (!botao) return;

    abas.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));

    botao.classList.add("active");
    abas
      .querySelectorAll(".tab")
      .forEach((t) => t.setAttribute("aria-pressed", t === botao));
    filtrar(botao.dataset.cat);
  };
}

function normalizarTexto(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function filtrar(categoria, pagina = 1) {
  paginaAtual = pagina;
  const pesquisa = normalizarTexto(
    document.getElementById("pesquisaLivro").value,
  );

  const disponibilidade = document.getElementById(
    "filtroDisponibilidade",
  ).value;

  const ordenacao = document.getElementById("ordenacaoLivros").value;

  const grade = document.getElementById("bookGrid");

  const cards = [...livros];
  cards.sort((livroA, livroB) => {
    switch (ordenacao) {
      case "az":
        return livroA.titulo.localeCompare(livroB.titulo, "pt-BR");

      case "za":
        return livroB.titulo.localeCompare(livroA.titulo, "pt-BR");

      case "autor":
        return livroA.autor.localeCompare(livroB.autor, "pt-BR");

      case "recentes":
        return livroB.id - livroA.id;

      default:
        return 0;
    }
  });
  const cardsEncontrados = [];
  cards.forEach((livro) => {
    const correspondeCategoria =
      categoria === "Todos" || livro.categoria === categoria;

    const correspondePesquisa =
      normalizarTexto(livro.titulo).includes(pesquisa) ||
      normalizarTexto(livro.autor).includes(pesquisa) ||
      normalizarTexto(livro.isbn)
        .replace(/[\s-]/g, "")
        .includes(pesquisa.replace(/[\s-]/g, ""));

    const correspondeDisponibilidade =
      disponibilidade === "todos" ||
      (disponibilidade === "disponiveis" && livro.disponivel === true) ||
      (disponibilidade === "emprestados" && livro.disponivel === false);

    const mostrar =
      correspondeCategoria && correspondePesquisa && correspondeDisponibilidade;

    if (mostrar) cardsEncontrados.push(livro);
  });
  const encontrados = cardsEncontrados.length;

  const totalPaginas = Math.max(1, Math.ceil(encontrados / LIVROS_POR_PAGINA));

  paginaAtual = Math.min(Math.max(1, paginaAtual), totalPaginas);

  const inicio = (paginaAtual - 1) * LIVROS_POR_PAGINA;

  const fim = Math.min(inicio + LIVROS_POR_PAGINA, encontrados);

  renderPagina(cardsEncontrados.slice(inicio, fim));
  const resultado = document.getElementById("resultadoPesquisa");

  resultado.textContent =
    encontrados === 0
      ? "Nenhum livro encontrado."
      : `Exibindo ${inicio + 1}–${fim} de ${encontrados} livros encontrados`;

  montarPaginacao(totalPaginas, categoria);
}

function montarPaginacao(totalPaginas, categoria) {
  const paginacao = document.getElementById("paginacaoLivros");

  paginacao.replaceChildren();

  if (totalPaginas <= 1) return;

  function criarBotao(texto, pagina, desabilitado = false) {
    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "pagination-btn";
    botao.textContent = texto;
    botao.disabled = desabilitado;

    if (pagina === paginaAtual && typeof texto === "number") {
      botao.classList.add("active");
      botao.setAttribute("aria-current", "page");
    }

    botao.addEventListener("click", () => {
      filtrar(categoria, pagina);
    });

    paginacao.appendChild(botao);
  }

  criarBotao("Anterior", paginaAtual - 1, paginaAtual === 1);

  for (let i = 1; i <= totalPaginas; i++) {
    criarBotao(i, i);
  }

  criarBotao("Próxima", paginaAtual + 1, paginaAtual === totalPaginas);
}

function renderPagina(pagina) {
  lazy.disconnect();
  const grade = document.getElementById("bookGrid");

  grade.innerHTML = pagina
    .map(
      (l) => `
      <article class="book-card" data-cat="${esc(l.categoria)}">
        <div class="stage scene" style="--stage:${l.fundo}">${livroHTML(l)}</div>
        <div class="info">
          <p class="cat">${esc(l.categoria)}</p>
          <h3>${esc(l.titulo)}</h3>
          <p class="author">${esc(l.autor)}</p>
          
        
<span class="availability ${l.disponivel === true ? "disponivel" : l.disponivel === false ? "emprestado" : "indefinido"}">
    <span class="availability-dot"></span>
    ${l.disponivel === true ? "Disponível" : l.disponivel === false ? "Emprestado" : "Status indisponível"}
</span>


<div class="book-actions">
    <button class="buy" type="button" data-id="${l.id}">
        Ver detalhes
    </button>

    <button class="btn-editar" type="button" data-editar="${l.id}">
        ${icon("pencil")} Editar
    </button>

    <button class="btn-excluir" type="button" data-excluir="${l.id}">
        ${icon("trash-2")} Excluir
    </button>
</div>

</div>

      </article>`,
    )
    .join("");

  grade
    .querySelectorAll(".front")
    .forEach((face, n) => observarCapa(pagina[n], face));
}
function montarCatalogo() {
  const grade = el("bookGrid");
  filtrar(
    document.querySelector("#tabs .tab.active")?.dataset.cat || "Todos",
    paginaAtual,
  );
  grade.onclick = (e) => {
    const botaoExcluir = e.target.closest("[data-excluir]");

    if (botaoExcluir) {
      const idLivro = Number(botaoExcluir.dataset.excluir);

      excluirLivro(idLivro);
      return;
    }

    const botaoEditar = e.target.closest("[data-editar]");

    if (botaoEditar) {
      const livro = livros.find(
        (l) => l.id === Number(botaoEditar.dataset.editar),
      );

      if (livro) {
        abrirEdicaoLivro(livro);
      }

      return;
    }

    const botaoDetalhes = e.target.closest(".buy");

    if (botaoDetalhes) {
      const livro = livros.find(
        (l) => l.id === Number(botaoDetalhes.dataset.id),
      );

      if (livro) {
        mostrarDetalhes(
    livro,
    botaoDetalhes.closest(".book-card")?.querySelector(".book")
);
      }
    }
  };
}

let temporizador;

function mostrarAviso(texto) {

    const toast = el("toast");
    const mensagem = String(texto ?? "");

    const sucesso = /com sucesso[.!]?\s*$/i.test(
        mensagem
    );

    const aviso = !sucesso &&
        /^(Preencha|A devolução deve|Este empréstimo)/.test(mensagem);

    toast.classList.remove("show");

    clearTimeout(temporizador);

    (
        document.querySelector("dialog[open]") ||
        document.body
    ).append(toast);

    toast.classList.toggle("failure", !sucesso);

    toast.classList.toggle("warning", aviso);

    toast.classList.toggle("sucesso-desenhado", sucesso);

    const simbolo = document.createElement("span");

    simbolo.className = "feedback-icone";

    simbolo.setAttribute("aria-hidden", "true");

simbolo.innerHTML = sucesso
  ? `
    <svg
      class="librix-check-svg"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        pathLength="1"
      />

      <path
        d="M14 24l7 7 13-15"
        pathLength="1"
      />
    </svg>
  `
  : icon(aviso ? "clock-alert" : "x");  

    const conteudo = document.createElement("span");

    conteudo.className = "feedback-texto";

    conteudo.textContent = mensagem;

    toast.replaceChildren(simbolo, conteudo);

    const duracao = sucesso ? 2600 : 6000;;

    toast.style.setProperty(
        "--toast-duracao",
        `${duracao}ms`
    );

    void toast.offsetWidth;

    toast.classList.add("show");

    temporizador = setTimeout(() => {

        toast.classList.remove("show");

    }, duracao);
}

function animarDetalhes(modal, abrir, pontoInicial = null) {

    animacaoDetalhes?.cancel();
    animacaoDetalhes = null;

    if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !origemDetalhes?.isConnected ||
        typeof modal.animate !== "function"
    ) return null;

    const destino = modal.querySelector("#detalheCapa .book");

    if (!destino) return null;

    const origem =
        pontoInicial || origemDetalhes.getBoundingClientRect();

    const alvo = destino.getBoundingClientRect();
    const caixa = modal.getBoundingClientRect();

    if (
        !origem.width ||
        !origem.height ||
        !alvo.width ||
        !alvo.height
    ) return null;

    const centroX = alvo.left + alvo.width / 2;
    const centroY = alvo.top + alvo.height / 2;

    const dx = origem.left + origem.width / 2 - centroX;
    const dy = origem.top + origem.height / 2 - centroY;

    const escala = Math.max(
        0.2,
        Math.min(
            0.85,
            origem.width / alvo.width,
            origem.height / alvo.height
        )
    );

    const pivo =
        `${centroX - caixa.left}px ${centroY - caixa.top}px`;

    const pequeno = {
        transform: `translate(${dx}px, ${dy}px) scale(${escala})`,
        transformOrigin: pivo,
        opacity: 0.35
    };

    const grande = {
        transform: "none",
        transformOrigin: pivo,
        opacity: 1
    };

    animacaoDetalhes = modal.animate(
        abrir ? [pequeno, grande] : [grande, pequeno],
        {
            duration: abrir ? 460 : 330,
            easing: "cubic-bezier(0.2, 0.65, 0.2, 1)",
            fill: "both"
        }
    );

    return animacaoDetalhes;
}


function mostrarDetalhes(livro, origem = null) {

    const modal = document.getElementById("modalLivro");

    if (modal.open) return;

    origemDetalhes = origem;

    const pontoInicial = origem?.getBoundingClientRect();

    document.getElementById("detalheTitulo").textContent = livro.titulo;

    document.getElementById("detalheAutor").textContent = livro.autor;

    document.getElementById("detalheCategoria").textContent =
        livro.categoria;

    document.getElementById("detalheISBN").textContent =
        livro.isbn || "Não informado";

    document.getElementById("detalheAno").textContent =
        livro.ano_publicacao ?? "Não informado";

    const status = document.getElementById("detalheStatus");

    const disponibilidade = document.getElementById(
        "detalheDisponibilidade"
    );

    status.classList.remove(
        "disponivel",
        "emprestado",
        "indefinido"
    );

    if (livro.disponivel === true) {

        status.classList.add("disponivel");

        disponibilidade.textContent =
            "Disponível para empréstimo";

    } else if (livro.disponivel === false) {

        status.classList.add("emprestado");

        disponibilidade.textContent = "Livro emprestado";

    } else {

        status.classList.add("indefinido");

        disponibilidade.textContent = "Status indisponível";
    }

    const area = document.getElementById("detalheCapa");

    if (origem) {

        area.replaceChildren(origem.cloneNode(true));

    } else {

        area.innerHTML = livroHTML(livro);
    }

    const frente = area.querySelector(".front");

    if (frente && !frente.querySelector(".imagem-capa")) {
        carregarCapa(livro, frente);
    }

    modal.showModal();

    const animacao = animarDetalhes(
        modal,
        true,
        pontoInicial
    );

    animacao?.finished.then(() => {

        if (animacaoDetalhes === animacao) {
            animacao.cancel();
            animacaoDetalhes = null;
        }

    }, () => {});
}


function fecharDetalhes() {

    const modal = document.getElementById("modalLivro");

    if (!modal.open || fechandoDetalhes) return;

    fechandoDetalhes = true;

    function finalizar() {

        modal.close();

        animacaoDetalhes?.cancel();

        animacaoDetalhes = null;
        origemDetalhes = null;
        fechandoDetalhes = false;
    }

    const animacao = animarDetalhes(modal, false);

    if (animacao) {
        animacao.finished.then(finalizar, finalizar);
    } else {
        finalizar();
    }
}
/* ========== TESTE DE CONEXÃO COM A API ========== */

async function testarConexaoAPI() {
  try {
    const resposta = await apiLibrix(`${API_URL}/health`);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    console.log("Librix conectado ao FastAPI!");
  } catch (erro) {
    console.error("Não foi possível conectar ao FastAPI:", erro);
  }
}

async function cadastrarLeitor(event) {
  event.preventDefault();

  const nome = document.getElementById("nomeLeitor").value.trim();
  const email = document.getElementById("emailLeitor").value.trim();
  const telefone = document.getElementById("telefoneLeitor").value.trim();

  const leitor = {
    nome: nome,
    email: email,
    telefone: telefone,
  };

  try {
    const resposta = await apiLibrix(`${API_URL}/leitores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(leitor),
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    mostrarAviso("Leitor cadastrado com sucesso!");

    document.getElementById("formLeitor").reset();

    await carregarLeitores();
    await carregarOpcoesEmprestimo();
    await carregarEmprestimos();
  } catch (erro) {
    console.error("Erro ao cadastrar leitor:", erro);
    mostrarAviso("Não foi possível cadastrar o leitor.");
  }
}

async function carregarLeitores() {
  try {
    const resposta = await apiLibrix(`${API_URL}/leitores`);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const leitores = await resposta.json();
    leitoresCache = leitores;
    el("totalLeitores").textContent = leitores.length;
    contar("leitores", leitores.length);

    const tabela = document.getElementById("tabelaLeitores");

    tabela.innerHTML = "";

    if (leitores.length === 0) {
      tabela.innerHTML = `
    <tr>
      <td colspan="4">Nenhum leitor cadastrado.</td>
    </tr>
  `;
      return;
    }

    leitores.forEach((leitor) => {
      const linha = document.createElement("tr");

      const campos = [leitor.id_leitor, leitor.nome, leitor.email];

      campos.forEach((valor) => {
        const coluna = document.createElement("td");
        coluna.textContent = valor ?? "";
        linha.appendChild(coluna);
      });

      const colunaAcoes = document.createElement("td");

      const botaoEditar = document.createElement("button");
      botaoEditar.type = "button";
      botaoEditar.className = "btn-editar";
      botaoEditar.innerHTML = icon("pencil") + "Editar";
      botaoEditar.addEventListener("click", () => {
        editarLeitor(leitor);
      });

      const botaoExcluir = document.createElement("button");
      botaoExcluir.type = "button";
      botaoExcluir.className = "btn-excluir";
      botaoExcluir.innerHTML = icon("trash-2") + "Excluir";
      botaoExcluir.addEventListener("click", () => {
        excluirLeitor(leitor.id_leitor);
      });

      colunaAcoes.appendChild(botaoEditar);
      colunaAcoes.appendChild(botaoExcluir);
linha.appendChild(colunaAcoes);

prepararAcoesDeslizantes(linha);

tabela.appendChild(linha);   
 });
  } catch (erro) {
    el("tabelaLeitores").rows[0]?.cells[0] &&
      (el("tabelaLeitores").rows[0].cells[0].textContent =
        "Erro ao carregar leitores.");
    el("errors").hidden = false;
  }
}

async function excluirLeitor(idLeitor) {
  const confirmar = await perguntar(
    "Tem certeza que deseja excluir este leitor?",
  );

  if (!confirmar) {
    return;
  }

  try {
    const resposta = await apiLibrix(`${API_URL}/leitores/${idLeitor}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    mostrarAviso("Leitor excluído com sucesso!");

await animarExclusaoLinha(
  "tabelaLeitores",
  idLeitor
);

await carregarLeitores();

    await carregarOpcoesEmprestimo();
    await carregarEmprestimos();
  } catch (erro) {
    console.error("Erro ao excluir leitor:", erro);
    mostrarAviso("Não foi possível excluir o leitor.");
  }
}

let leitorEmEdicao = null;

function editarLeitor(leitor) {
  leitorEmEdicao = leitor.id_leitor;

  document.getElementById("editarNome").value = leitor.nome;
  document.getElementById("editarEmail").value = leitor.email;
  document.getElementById("editarTelefone").value = leitor.telefone;

  document.getElementById("modalEditarLeitor").showModal();
}

async function salvarEdicaoLeitor(event) {
  event.preventDefault();

  if (leitorEmEdicao === null) return;

  const nome = document.getElementById("editarNome").value.trim();
  const email = document.getElementById("editarEmail").value.trim();
  const telefone = document.getElementById("editarTelefone").value.trim();

  if (!nome || !email || !telefone) {
    mostrarAviso("Preencha todos os campos!");
    return;
  }

  try {
    const resposta = await apiLibrix(`${API_URL}/leitores/${leitorEmEdicao}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nome,
        email,
        telefone,
      }),
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    document.getElementById("modalEditarLeitor").close();

    leitorEmEdicao = null;

    mostrarAviso("Leitor atualizado com sucesso!");

    await carregarLeitores();
    await carregarOpcoesEmprestimo();
    await carregarEmprestimos();
  } catch (erro) {
    console.error("Erro ao atualizar leitor:", erro);
    mostrarAviso("Não foi possível salvar as alterações.");
  }
}

async function carregarLivros() {
  try {
    const resposta = await apiLibrix(`${API_URL}/livros`);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const livrosAPI = await resposta.json();

    const coresCapas = [
      ["#2b4c7e", "#16294a", "#bcc3e0"],
      ["#386888", "#132c51", "#12192a"],
      ["#1f7a5c", "#0d3b2d", "#c9e3d6"],
      ["#507ea4", "#192f46", "#20283d"],
    ];

    const livrosFormatados = livrosAPI.map((livro, indice) => {
      const cores = coresCapas[indice % coresCapas.length];

      return {
        id: livro.id_livro,
        titulo: livro.titulo,
        autor: livro.autor,
        categoria: livro.categoria,
        isbn: livro.isbn,
        ano_publicacao: livro.ano_publicacao,
        disponivel: livro.disponivel,
        imagem: livro.imagem,
        c1: cores[0],
        c2: cores[1],
        fundo: cores[2],
      };
    });

    livros = livrosFormatados;
    contar("catalogo", livros.length);
    montarHero();

    categorias = [
      "Todos",
      ...new Set(livros.map((livro) => livro.categoria).filter(Boolean)),
    ];

    montarAbas();
    montarCatalogo();

    document.getElementById("totalLivros").textContent = livros.length;

    document.getElementById("totalDisponiveis").textContent = livros.filter(
      (livro) => livro.disponivel === true,
    ).length;

    document.getElementById("totalEmprestados").textContent = livros.filter(
      (livro) => livro.disponivel === false,
    ).length;
  } catch (erro) {
    el("heroBook").textContent = "Acervo temporariamente indisponível.";
    el("resultadoPesquisa").textContent = "Erro ao carregar livros.";
    el("errors").hidden = false;
  }
}

async function cadastrarLivro(event) {
  event.preventDefault();

  const livro = {
    titulo: document.getElementById("tituloLivro").value.trim(),
    autor: document.getElementById("autorLivro").value.trim(),
    isbn: document.getElementById("isbnLivro").value.trim(),
    ano_publicacao: Number(document.getElementById("anoLivro").value),
    categoria: document.getElementById("categoriaLivro").value.trim(),
    imagem: document.getElementById("imagemLivro").value.trim() || null,
  };

  try {
    const resposta = await apiLibrix(`${API_URL}/livros`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(livro),
    });

    if (!resposta.ok) {
      const erroAPI = await resposta.text();
      throw new Error(`Erro HTTP ${resposta.status}: ${erroAPI}`);
    }

    mostrarAviso("Livro cadastrado com sucesso!");

    document.getElementById("formLivro").reset();

    await carregarLivros();
    await carregarOpcoesEmprestimo();
    await carregarEmprestimos();
  } catch (erro) {
    console.error("Erro ao cadastrar livro:", erro);
    mostrarAviso("Não foi possível cadastrar o livro.");
  }
}

let livroEmEdicao = null;

function abrirEdicaoLivro(livro) {
  livroEmEdicao = livro.id;

  document.getElementById("editarTituloLivro").value = livro.titulo;
  document.getElementById("editarAutorLivro").value = livro.autor;
  document.getElementById("editarISBNLivro").value = livro.isbn;
  document.getElementById("editarAnoLivro").value = livro.ano_publicacao;
  document.getElementById("editarCategoriaLivro").value = livro.categoria;
  document.getElementById("editarImagemLivro").value = livro.imagem || "";

  document.getElementById("modalEditarLivro").showModal();
}

async function salvarEdicaoLivro(event) {
  event.preventDefault();

  if (livroEmEdicao === null) return;

  const livroAtualizado = {
    titulo: document.getElementById("editarTituloLivro").value.trim(),
    autor: document.getElementById("editarAutorLivro").value.trim(),
    isbn: document.getElementById("editarISBNLivro").value.trim(),
    ano_publicacao: Number(document.getElementById("editarAnoLivro").value),
    categoria: document.getElementById("editarCategoriaLivro").value.trim(),
    imagem: document.getElementById("editarImagemLivro").value.trim() || null,
  };

  try {
    const resposta = await apiLibrix(`${API_URL}/livros/${livroEmEdicao}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(livroAtualizado),
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text();
      throw new Error(`Erro HTTP ${resposta.status}: ${detalhe}`);
    }

    document.getElementById("modalEditarLivro").close();

    livroEmEdicao = null;

    mostrarAviso("Livro atualizado com sucesso!");

    await carregarLivros();
    await carregarOpcoesEmprestimo();
    await carregarEmprestimos();
  } catch (erro) {
    console.error("Erro ao atualizar livro:", erro);
    mostrarAviso("Não foi possível salvar as alterações.");
  }
}

async function excluirLivro(idLivro) {
  const confirmar = await perguntar(
    "Tem certeza que deseja excluir este livro?",
  );

  if (!confirmar) return;

  try {
    const resposta = await apiLibrix(`${API_URL}/livros/${idLivro}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text();
      throw new Error(`Erro HTTP ${resposta.status}: ${detalhe}`);
    }

    mostrarAviso("Livro excluído com sucesso!");

    await carregarLivros();
    await carregarOpcoesEmprestimo();
    await carregarEmprestimos();
  } catch (erro) {
    console.error("Erro ao excluir livro:", erro);
    mostrarAviso("Não foi possível excluir o livro.");
  }
}

async function carregarOpcoesEmprestimo() {
  try {
    const respostaLivros = await apiLibrix(`${API_URL}/livros/disponiveis`);

    if (!respostaLivros.ok || !leitoresCache) {
      throw new Error("Erro ao buscar livros ou leitores.");
    }

    const livrosAPI = await respostaLivros.json();
    const leitoresAPI = leitoresCache;

    const selectLivros = document.getElementById("livroEmprestimo");
    const selectLeitores = document.getElementById("leitorEmprestimo");

    selectLivros.innerHTML = '<option value="">Selecione um livro</option>';
    selectLeitores.innerHTML = '<option value="">Selecione um leitor</option>';

    livrosAPI.forEach((livro) => {
      const opcao = document.createElement("option");
      opcao.value = livro.id_livro;
      opcao.textContent = `${livro.titulo} - ${livro.autor}`;
      selectLivros.appendChild(opcao);
    });

    leitoresAPI.forEach((leitor) => {
      const opcao = document.createElement("option");
      opcao.value = leitor.id_leitor;
      opcao.textContent = leitor.nome;
      selectLeitores.appendChild(opcao);
    });
  } catch (erro) {
    console.error("Erro ao carregar opções de empréstimo:", erro);
    mostrarAviso("Não foi possível carregar livros e leitores.");
  }
}

async function cadastrarEmprestimo(event) {
  event.preventDefault();

  const emprestimo = {
    id_livro: Number(document.getElementById("livroEmprestimo").value),
    id_leitor: Number(document.getElementById("leitorEmprestimo").value),
    data_emprestimo: document.getElementById("dataEmprestimo").value,
    data_prevista: document.getElementById("dataPrevista").value,
  };

  if (emprestimo.data_prevista <= emprestimo.data_emprestimo) {
    mostrarAviso("A devolução deve ser posterior ao empréstimo!");
    return;
  }

  try {
    const resposta = await apiLibrix(`${API_URL}/emprestimos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emprestimo),
    });

    if (!resposta.ok) {
      const erroAPI = await resposta.json();
      const mensagem =
        typeof erroAPI.detail === "string"
          ? erroAPI.detail
          : "Não foi possível registrar o empréstimo.";

      throw new Error(mensagem);
    }

    mostrarAviso("Empréstimo registrado com sucesso!");

    document.getElementById("formEmprestimo").reset();

    await carregarLivros();
    await carregarEmprestimos();
    await carregarOpcoesEmprestimo();
  } catch (erro) {
    console.error("Erro ao cadastrar empréstimo:", erro);
    mostrarAviso(erro.message);
  }
}

function formatarData(data) {
  if (!data) return "-";
  return data.split("-").reverse().join("/");
}

function dataHoje() {
  const hoje = new Date();

  return [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0"),
  ].join("-");
}

async function carregarEmprestimos() {
  const tabela = document.getElementById("tabelaEmprestimos");

  try {
    const resposta = await apiLibrix(`${API_URL}/emprestimos`);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ${resposta.status}`);
    }

    const emprestimos = await resposta.json();

    contar("emprestimos", emprestimos.length);
  const quantidadeAtrasada = emprestimos.filter(
    (e) => !e.data_devolucao && e.data_prevista < dataHoje()
).length;

el("atrasados").textContent = quantidadeAtrasada;

el("cardAtrasos")?.classList.toggle(
    "atraso-destaque",
    quantidadeAtrasada > 0
);

const descricao = el("descricaoAtrasos");

const atalho = el("atalhoAtrasos");

if (descricao) {
    descricao.textContent = quantidadeAtrasada > 0
        ? "Requer atenção"
        : "Nenhum empréstimo atrasado";
}

if (atalho) {
    atalho.hidden = quantidadeAtrasada === 0;
}
    const ativos = emprestimos.filter((e) => !e.data_devolucao);

    const devolvidos = emprestimos.filter((e) => Boolean(e.data_devolucao));

    document.getElementById("emprestimosAtivos").textContent = ativos.length;

    document.getElementById("totalDevolucoes").textContent = devolvidos.length;

    tabela.innerHTML = "";

    if (emprestimos.length === 0) {
      tabela.innerHTML = `
        <tr>
          <td colspan="7">Nenhum empréstimo registrado.</td>
        </tr>
      `;
      return;
    }

    emprestimos.forEach((emprestimo) => {
      const linha = document.createElement("tr");

      let status = "Ativo";
      let classeStatus = "status-ativo";

      if (emprestimo.data_devolucao) {
        status = "Devolvido";
        classeStatus = "status-devolvido";
      } else if (emprestimo.data_prevista < dataHoje()) {
        status = "Atrasado";
        classeStatus = "status-atrasado";
      }

      const campos = [
        emprestimo.id_emprestimo,
        emprestimo.livro,
        emprestimo.leitor,
        formatarData(emprestimo.data_emprestimo),
        formatarData(emprestimo.data_prevista),
      ];

      campos.forEach((valor) => {
        const coluna = document.createElement("td");
        coluna.textContent = valor ?? "";
        linha.appendChild(coluna);
      });

      const colunaStatus = document.createElement("td");
      const textoStatus = document.createElement("span");

      textoStatus.className = classeStatus;
      textoStatus.textContent = status;

      colunaStatus.appendChild(textoStatus);
      linha.appendChild(colunaStatus);

      const colunaAcoes = document.createElement("td");
      colunaAcoes.className = "acoes-emprestimo";

      if (!emprestimo.data_devolucao) {
        const botaoEditar = document.createElement("button");

        botaoEditar.type = "button";
        botaoEditar.className = "btn-editar";
        botaoEditar.innerHTML = icon("pencil") + "Editar";

        botaoEditar.addEventListener("click", () => {
          abrirEdicaoEmprestimo(emprestimo.id_emprestimo);
        });

        colunaAcoes.appendChild(botaoEditar);
      }

      const botaoExcluir = document.createElement("button");

      botaoExcluir.type = "button";
      botaoExcluir.className = "btn-excluir";
      botaoExcluir.innerHTML = icon("trash-2") + "Excluir";

      botaoExcluir.addEventListener("click", () => {
        excluirEmprestimo(emprestimo.id_emprestimo);
      });

      colunaAcoes.appendChild(botaoExcluir);

      if (!emprestimo.data_devolucao) {
        const botaoDevolver = document.createElement("button");

        botaoDevolver.type = "button";
        botaoDevolver.className = "btn-devolver";
        botaoDevolver.innerHTML = icon("undo-2") + "Devolver";

        botaoDevolver.addEventListener("click", () => {
          registrarDevolucao(emprestimo.id_emprestimo);
        });

        colunaAcoes.appendChild(botaoDevolver);
      }

   linha.appendChild(colunaAcoes);

prepararAcoesDeslizantes(linha);

tabela.appendChild(linha);
    });
  } catch (erro) {
    el("errors").hidden = false;

    tabela.innerHTML = `
      <tr>
        <td colspan="7">Erro ao carregar empréstimos.</td>
      </tr>
    `;
  }
}

async function registrarDevolucao(idEmprestimo) {
  const confirmar = await perguntar(
    "Deseja registrar a devolução deste livro?",
  );

  if (!confirmar) return;

  const dataDevolucao = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0"),
  ].join("-");

  try {
    const resposta = await apiLibrix(
      `${API_URL}/emprestimos/${idEmprestimo}/devolucao`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data_devolucao: dataDevolucao,
        }),
      },
    );

    if (!resposta.ok) {
      const detalhe = await resposta.text();
      throw new Error(`Erro HTTP ${resposta.status}: ${detalhe}`);
    }

    mostrarAviso("Devolução registrada com sucesso!");

    await carregarEmprestimos();
    await carregarLivros();
    await carregarOpcoesEmprestimo();
  } catch (erro) {
    console.error("Erro ao registrar devolução:", erro);
    mostrarAviso("Não foi possível registrar a devolução.");
  }
}

let emprestimoEmEdicao = null;

async function abrirEdicaoEmprestimo(idEmprestimo) {
  try {
    const [respostaEmprestimo, respostaLivros, respostaLeitores] =
      await Promise.all([
        apiLibrix(`${API_URL}/emprestimos/${idEmprestimo}`),
        apiLibrix(`${API_URL}/livros/disponiveis`),
        apiLibrix(`${API_URL}/leitores`),
      ]);

    if (!respostaEmprestimo.ok || !respostaLivros.ok || !respostaLeitores.ok) {
      throw new Error("Erro ao carregar os dados.");
    }

    const emprestimo = await respostaEmprestimo.json();
    const livrosAPI = await respostaLivros.json();
    const leitoresAPI = await respostaLeitores.json();

    if (emprestimo.data_devolucao) {
      mostrarAviso("Este empréstimo já foi devolvido.");
      return;
    }

    emprestimoEmEdicao = idEmprestimo;

    const selectLivro = document.getElementById("editarLivroEmprestimo");

    const selectLeitor = document.getElementById("editarLeitorEmprestimo");

    selectLivro.innerHTML = "";
    selectLeitor.innerHTML = "";

    if (!livrosAPI.some((livro) => livro.id_livro === emprestimo.id_livro)) {
      livrosAPI.push({
        id_livro: emprestimo.id_livro,
        titulo: emprestimo.livro,
      });
    }

    livrosAPI.forEach((livro) => {
      const opcao = document.createElement("option");

      opcao.value = livro.id_livro;
      opcao.textContent = livro.titulo;

      selectLivro.appendChild(opcao);
    });

    leitoresAPI.forEach((leitor) => {
      const opcao = document.createElement("option");

      opcao.value = leitor.id_leitor;
      opcao.textContent = leitor.nome;

      selectLeitor.appendChild(opcao);
    });

    selectLivro.value = emprestimo.id_livro;
    selectLeitor.value = emprestimo.id_leitor;

    document.getElementById("editarDataEmprestimo").value =
      emprestimo.data_emprestimo;

    document.getElementById("editarDataPrevista").value =
      emprestimo.data_prevista;

    document.getElementById("modalEditarEmprestimo").showModal();
  } catch (erro) {
    console.error("Erro ao abrir edição:", erro);
    mostrarAviso("Não foi possível carregar o empréstimo.");
  }
}

async function salvarEdicaoEmprestimo(event) {
  event.preventDefault();

  if (emprestimoEmEdicao === null) return;

  const emprestimo = {
    id_livro: Number(document.getElementById("editarLivroEmprestimo").value),

    id_leitor: Number(document.getElementById("editarLeitorEmprestimo").value),

    data_emprestimo: document.getElementById("editarDataEmprestimo").value,

    data_prevista: document.getElementById("editarDataPrevista").value,
  };

  if (emprestimo.data_prevista <= emprestimo.data_emprestimo) {
    mostrarAviso("A devolução deve ser posterior ao empréstimo!");
    return;
  }

  try {
    const resposta = await apiLibrix(
      `${API_URL}/emprestimos/${emprestimoEmEdicao}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emprestimo),
      },
    );

    if (!resposta.ok) {
      const erroAPI = await resposta.json();

      throw new Error(
        typeof erroAPI.detail === "string"
          ? erroAPI.detail
          : "Não foi possível atualizar o empréstimo.",
      );
    }

    document.getElementById("modalEditarEmprestimo").close();

    emprestimoEmEdicao = null;

    mostrarAviso("Empréstimo atualizado com sucesso!");

    await carregarEmprestimos();
    await carregarLivros();
    await carregarOpcoesEmprestimo();
  } catch (erro) {
    console.error("Erro ao atualizar empréstimo:", erro);
    mostrarAviso(erro.message);
  }
}

async function excluirEmprestimo(idEmprestimo) {
  const confirmar = await perguntar(
    "Tem certeza que deseja excluir este empréstimo? " +
      "Esta ação não poderá ser desfeita.",
  );

  if (!confirmar) return;

  try {
    const resposta = await apiLibrix(`${API_URL}/emprestimos/${idEmprestimo}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      const erroAPI = await resposta.json();

      throw new Error(
        typeof erroAPI.detail === "string"
          ? erroAPI.detail
          : "Não foi possível excluir o empréstimo.",
      );
    }

   mostrarAviso("Empréstimo excluído com sucesso!");

await animarExclusaoLinha(
  "tabelaEmprestimos",
  idEmprestimo
);

await carregarEmprestimos();

    await carregarLivros();
    await carregarOpcoesEmprestimo();
  } catch (erro) {
    console.error("Erro ao excluir empréstimo:", erro);
    mostrarAviso(erro.message);
  }
}

// Navegação e componentes compartilhados
const el = (id) => document.getElementById(id);
let leitoresCache;
function esc(value) {
  const span = document.createElement("span");
  span.textContent = value ?? "";
  return span.innerHTML.replaceAll('"', "&quot;");
}
function icon(name) {
  return (
    '<svg class="ico" aria-hidden="true"><use href="#i-' + name + '"/></svg>'
  );
}
function perguntar(texto) {
  const modal = el("confirmacao");
  modal.querySelector("p").textContent = texto;
  modal.returnValue = "no";
  modal.showModal();
  return new Promise((resolve) =>
    modal.addEventListener(
      "close",
      () => resolve(modal.returnValue === "yes"),
      { once: true },
    ),
  );
}
const pending = new WeakMap();
const lazy = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      lazy.unobserve(target);
      carregarCapa(pending.get(target), target);
    }
  },
  { rootMargin: "180px" },
);
function observarCapa(livro, face) {
  pending.set(face, livro);
  lazy.observe(face);
}
function contar(id, n) {
  (id === "catalogo"
    ? el("bookGrid").closest("details")
    : el(id)
  ).querySelector("summary span").textContent = n;
}
function iniciarInterface() {
  document.querySelectorAll(".cadastro-opcionais").forEach((bloco) => {

    const campo = bloco.querySelector("input");

    campo.addEventListener("invalid", () => {
        bloco.open = true;
    });

    bloco.closest("form").addEventListener("reset", () => {
        bloco.open = false;
    });

    bloco.closest("dialog")?.addEventListener("close", () => {
        bloco.open = false;
    });

});
  document
    .querySelectorAll('form[id^="form"] button[type="submit"]')
    .forEach((button) =>
      button.insertAdjacentHTML(
        "afterbegin",
        icon(button.form.id.includes("Editar") ? "circle-check" : "plus"),
      ),
    );

  const catalogo = el("catalogo"),
    loans = el("emprestimos");
  const lista = catalogo.querySelector("details");
  document.querySelectorAll(".crud-list").forEach((d, n) => {
    const head = d.querySelector("summary"),
      content = head.nextElementSibling;
    content.id = "registros" + n;
    head.setAttribute("aria-controls", content.id);
    head.innerHTML =
      icon(["users-round", "calendar-clock", "book-open"][n]) +
      head.textContent +
      "<span>…</span>" +
      icon("chevron-down");
    const sync = () => head.setAttribute("aria-expanded", d.open);
    d.ontoggle = sync;
    sync();
  });
  document
    .querySelectorAll(".dashboard-card")
    .forEach((card, n) =>
      card.insertAdjacentHTML(
        "afterbegin",
        icon(
          [
            "library-big",
            "book-check",
            "book-up",
            "users-round",
            "calendar-clock",
            "circle-check",
            "clock-alert",
          ][n],
        ),
      ),
    );
  document.querySelectorAll("dialog").forEach((d, n) => {
    const title = d.querySelector("h2");
    title.id ||= "dialogTitle" + n;
    d.setAttribute("aria-labelledby", title.id);
    d.addEventListener("close", () => {
      if (d.contains(el("toast"))) document.body.append(el("toast"));
    });
  });
  el("quick").onsubmit = (e) => {
    e.preventDefault();
    document.querySelector(".center a").click();
  };
  document.querySelector(".center a").onclick = () => {
    const search = el("pesquisaLivro");
    search.value = el("quick").querySelector("input").value;
    el("filtroDisponibilidade").value = "todos";
    el("tabs").querySelector("button")?.click();
  };
  let started = false;

montarHero([
    {
        titulo: "Dom Casmurro",
        autor: "Machado de Assis",
        categoria: "Romance",
        ano_publicacao: 1988,
        imagem: "https://covers.openlibrary.org/b/olid/OL58063128M-L.jpg?default=false",
        c1: "#c9a66b",
        c2: "#54351f"
    },
    {
        titulo: "O Pequeno Príncipe",
        autor: "Antoine de Saint-Exupéry",
        categoria: "Ficção",
        ano_publicacao: 2016,
        isbn: "9781519047038",
        c1: "#d8bc80",
        c2: "#255BFF"
    },
    {
        titulo: "O Cortiço",
        autor: "Aluísio Azevedo",
        categoria: "Romance",
        ano_publicacao: 1990,
        isbn: "9788500714900",
        c1: "#a67c52",
        c2: "#3A2218"
    }
]);

  function navegar() {
    const hash = location.hash || "#inicio";
    const link = [...el("menuPrincipal").querySelectorAll("a")].find(
      (a) => a.hash === hash,
    );
    const key = link ? hash.slice(1) : "inicio";
    const home = key === "inicio",
      returns = key === "devolucoes";
      if (!home && !modoLibrix) {

    el("inicio").hidden = false;
    el("app").hidden = true;

    abrirAcesso(navegar);

    return;
}
    el("inicio").hidden = !home;
    el("app").hidden = home;
    el("menuPrincipal")
      .querySelector("[aria-current]")
      ?.removeAttribute("aria-current");
    link?.setAttribute("aria-current", "page");
    for (const section of document.querySelectorAll("#views>section"))
      section.hidden = section.id !== (returns ? "emprestimos" : key);
    if (key === "gerenciarLivros") el(key).append(lista);
    if (key === "catalogo") {
      catalogo.append(lista);
      lista.open = true;
    }
    el("returnTitle").hidden = !returns;
    loans.querySelector(".section-head").hidden = el("formEmprestimo").hidden =
      returns;
    if (returns) loans.querySelector("details").open = true;
    if (!home && !started) {

    started = true;

    el("resultadoPesquisa").textContent =
        "Carregando livros…";

    const books = carregarLivros();

    carregarEmprestimos();

    Promise.all([
        books,
        carregarLeitores()
    ]).then(carregarOpcoesEmprestimo);
}
    if (!home) el("views").focus({ preventScroll: true });
    window.scrollTo(0, 0);

    iniciarRoletaPainel(key);
  }
  window.addEventListener("hashchange", () => {
    transicionarNavegacao(navegar);
  });
  navegar();
}

function enviar(handler) {
    return async (event) => {

        event.preventDefault();

        const form = event.currentTarget;
        const button = form.querySelector('button[type="submit"]');

        if (!button || button.disabled) return;

        const conteudoOriginal = [...button.childNodes];
        const tamanho = button.getBoundingClientRect();

        const mensagem = form.id.includes("Editar")
            ? "Salvando..."
            : form.id === "formEmprestimo"
                ? "Registrando..."
                : "Cadastrando...";

        button.style.setProperty(
            "--largura-botao",
            `${Math.ceil(tamanho.width)}px`
        );

        button.style.setProperty(
            "--altura-botao",
            `${Math.ceil(tamanho.height)}px`
        );

        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.classList.add("librix-processando");

        button.textContent = mensagem;

        try {

            await handler(event);

        } finally {

            if (
                !window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches
            ) {
                button.textContent = "Finalizando...";

                button.classList.add("librix-finalizando");

                await new Promise(resolve => setTimeout(resolve, 800));
            }

            button.replaceChildren(...conteudoOriginal);

            button.classList.remove(
                "librix-processando",
                "librix-finalizando"
            );

            button.removeAttribute("aria-busy");

            button.style.removeProperty("--largura-botao");

            button.style.removeProperty("--altura-botao");

            button.disabled = false;
        }
    };
} 
