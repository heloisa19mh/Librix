let modoLibrix = null;
let csrfLibrix = "";
let continuarAcesso = null;


function iniciarModoDemo() {

    obterDemo();

    modoLibrix = "demo";
    csrfLibrix = "";

    sessionStorage.setItem("librix-modo", "demo");

    const indicador = document.getElementById("modoAcesso");

    indicador.textContent =
        "Modo demonstração · Use apenas dados fictícios";

    indicador.classList.add("modo-demo");
}


async function apiLibrix(url, opcoes = {}) {

    const destino = new URL(url, location.origin);

    if (destino.origin !== location.origin) {
        throw new Error("Destino não autorizado.");
    }

    if (destino.pathname === "/health") {
        return fetch(url, opcoes);
    }

    if (modoLibrix === "demo") {
        return apiDemo(destino, opcoes);
    }

if (modoLibrix !== "admin") {
        return new Response(
            JSON.stringify({
                detail: "Acesso administrativo necessário."
            }),
            {
                status: 401,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
    }

    const headers = new Headers(opcoes.headers || {});

    headers.set("X-CSRF-Token", csrfLibrix);

    const resposta = await fetch(url, {
        ...opcoes,
        headers,
        credentials: "same-origin",
        cache: "no-store"
    });

    if (resposta.status === 401) {
        voltarAoInicio();
    }

    return resposta;
}


function voltarAoInicio() {

    modoLibrix = null;
    csrfLibrix = "";

    sessionStorage.removeItem("librix-modo");

    document.getElementById("app").hidden = true;

    history.replaceState(
        null,
        "",
        location.pathname + location.search + "#inicio"
    );

    location.reload();
}


function abrirAcesso(continuar) {

    const modal = document.getElementById("modalAcesso");

    continuarAcesso = continuar;

    if (modal.open) return;

    document.getElementById("escolherAcesso").hidden = false;
    document.getElementById("loginLibrix").hidden = true;
    document.getElementById("tituloAcesso").textContent =
        "Como deseja acessar?";

    modal.showModal();
}


async function prepararAcesso() {

    const modal = document.getElementById("modalAcesso");
    const escolha = document.getElementById("escolherAcesso");
    const form = document.getElementById("loginLibrix");
    const erro = document.getElementById("erroLogin");

    const entrar = document.getElementById("entrarLibrix");
    const voltar = document.getElementById("voltarAcesso");
    const cancelar = document.getElementById("cancelarAcesso");

    document.getElementById("acessoDemo").onclick = () => {

    try {

        iniciarModoDemo();

        modal.close();

        continuarAcesso?.();

} catch (erro) {

    console.error("ERRO DEMO:", erro);

    mostrarAviso("Erro demo: " + erro.message);
}};
    document.getElementById("acessoAdmin").onclick = () => {

        escolha.hidden = true;
        form.hidden = false;
        erro.hidden = true;

        document.getElementById("tituloAcesso").textContent =
            "Acesso administrativo";

        document.getElementById("senhaLibrix").focus();
    };

    voltar.onclick = () => {

        form.reset();
        form.hidden = true;
        escolha.hidden = false;

        document.getElementById("tituloAcesso").textContent =
            "Como deseja acessar?";
    };

    cancelar.onclick = () => modal.close();

    modal.addEventListener("cancel", event => {
        if (entrar.disabled) event.preventDefault();
    });

    modal.addEventListener("close", () => {

        form.reset();

        if (!modoLibrix) {
            location.hash = "#inicio";
        }
    });

    form.addEventListener("submit", async event => {

        event.preventDefault();

        entrar.disabled = true;
        voltar.disabled = true;
        cancelar.disabled = true;
        entrar.textContent = "Entrando...";
        erro.hidden = true;

        try {

            const resposta = await fetch("/auth/login", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    "X-Librix-Request": "1"
                },
                body: JSON.stringify({
                    usuario: document.getElementById("usuarioLibrix").value,
                    senha: document.getElementById("senhaLibrix").value
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok || !dados.autenticado) {
                throw new Error(
                    typeof dados.detail === "string"
                        ? dados.detail
                        : "Não foi possível entrar."
                );
            }

            csrfLibrix = dados.csrf;
            modoLibrix = "admin";

            sessionStorage.setItem("librix-modo", "admin");

            form.reset();
            modal.close();

            continuarAcesso?.();

        } catch (e) {

            erro.textContent = e.message;
            erro.hidden = false;

        } finally {

            entrar.disabled = false;
            voltar.disabled = false;
            cancelar.disabled = false;
            entrar.textContent = "Entrar";
        }
    });

    document.getElementById("sairLibrix").onclick = async () => {
        if (modoLibrix === "demo") {

    sessionStorage.removeItem(DEMO_KEY);

    voltarAoInicio();

    return;
}

        try {

            const resposta = await fetch("/auth/logout", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "X-CSRF-Token": csrfLibrix
                }
            });

            if (!resposta.ok && resposta.status !== 401) {
                throw new Error();
            }

            voltarAoInicio();

        } catch {

            mostrarAviso("Não foi possível encerrar a sessão.");
        }
    };
if (sessionStorage.getItem("librix-modo") === "demo") {

    iniciarModoDemo();

    return;
}
    if (sessionStorage.getItem("librix-modo") === "admin") {

        try {

            const resposta = await fetch("/auth/sessao", {
                cache: "no-store",
                credentials: "same-origin"
            });

            const dados = await resposta.json();

            if (resposta.ok && dados.autenticado) {

                modoLibrix = "admin";
                csrfLibrix = dados.csrf;

            } else {

                sessionStorage.removeItem("librix-modo");
            }

        } catch {

            sessionStorage.removeItem("librix-modo");
        }
    }
}