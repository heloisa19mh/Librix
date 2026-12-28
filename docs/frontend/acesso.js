let modoLibrix = null;

const MODO_DEMO_KEY = "librix-pages-modo";

function iniciarModoDemo() {
    obterDemo();
    modoLibrix = "demo";

    sessionStorage.setItem(MODO_DEMO_KEY, "demo");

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

    if (modoLibrix !== "demo") {
        return new Response(
            JSON.stringify({
                detail: "Abra a demonstração."
            }),
            {
                status: 401,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
    }

    return apiDemo(destino, opcoes);
}

function abrirAcesso(continuar) {
    iniciarModoDemo();
    continuar?.();
}

function voltarAoInicio() {
    modoLibrix = null;

    sessionStorage.removeItem(DEMO_KEY);
    sessionStorage.removeItem(MODO_DEMO_KEY);

    history.replaceState(
        null,
        "",
        location.pathname + location.search + "#inicio"
    );

    location.reload();
}

async function prepararAcesso() {
    document.getElementById("sairLibrix").onclick =
        voltarAoInicio;

    if (sessionStorage.getItem(MODO_DEMO_KEY) === "demo") {
        iniciarModoDemo();
    }
}