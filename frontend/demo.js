const DEMO_KEY = "librix-demo-v1";

function demoData(dias = 0) {
    const d = new Date();
    d.setDate(d.getDate() + dias);

    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0")
    ].join("-");
}

function criarDadosDemo() {

    const titulos = [
        ["Dom Casmurro", "Machado de Assis", 1988, "Romance", "", "https://covers.openlibrary.org/b/olid/OL58063128M-L.jpg?default=false"],
        ["O Pequeno Príncipe", "Antoine de Saint-Exupéry", 2016, "Ficção", "9781519047038"],
        ["O Cortiço", "Aluísio Azevedo", 1990, "Romance", "9788500714900"],
        ["Memórias Póstumas de Brás Cubas", "Machado de Assis", 1881, "Romance"],
        ["O Alienista", "Machado de Assis", 1882, "Conto"],
        ["Iracema", "José de Alencar", 1865, "Romance"],
        ["O Guarani", "José de Alencar", 1857, "Romance"],
        ["Frankenstein", "Mary Shelley", 1818, "Terror"],
        ["Drácula", "Bram Stoker", 1897, "Terror"],
        ["Alice no País das Maravilhas", "Lewis Carroll", 1865, "Fantasia"],
        ["Orgulho e Preconceito", "Jane Austen", 1813, "Romance"],
        ["O Mágico de Oz", "L. Frank Baum", 1900, "Fantasia"]
    ];

    return {
        livros: titulos.map(([titulo, autor, ano_publicacao, categoria, isbn = "", imagem = null], i) => ({
            id_livro: i + 1, titulo, autor, ano_publicacao, categoria, isbn, imagem
        })),

        leitores: [1, 2, 3].map(id => ({
            id_leitor: id,
            nome: "Leitor Demonstração " + id,
            email: "leitor" + id + "@example.com",
            telefone: "00000000000",
            data_cadastro: demoData(-30)
        })),

        emprestimos: [
            {
                id_emprestimo: 1,
                id_livro: 1,
                id_leitor: 1,
                data_emprestimo: demoData(-3),
                data_prevista: demoData(11),
                data_devolucao: null
            },
            {
                id_emprestimo: 2,
                id_livro: 2,
                id_leitor: 2,
                data_emprestimo: demoData(-20),
                data_prevista: demoData(-6),
                data_devolucao: null
            },
            {
                id_emprestimo: 3,
                id_livro: 3,
                id_leitor: 3,
                data_emprestimo: demoData(-15),
                data_prevista: demoData(-1),
                data_devolucao: demoData(-2)
            }
        ],

        proximo: {
            livros: 13,
            leitores: 4,
            emprestimos: 4
        }
    };
}

function obterDemo() {

    let dados;

    try {
        dados = JSON.parse(sessionStorage.getItem(DEMO_KEY));
    } catch {}

    if (!dados || !Array.isArray(dados.livros) ||
        !Array.isArray(dados.leitores) ||
        !Array.isArray(dados.emprestimos) || !dados.proximo) {

        dados = criarDadosDemo();

        sessionStorage.setItem(
            DEMO_KEY,
            JSON.stringify(dados)
        );
    }

    return dados;
}

function apiDemo(destino, opcoes = {}) {

    const estado = obterDemo();

    const [tipo, segmento, acao, ...extra] =
        destino.pathname.split("/").filter(Boolean);

    const metodo = (opcoes.method || "GET").toUpperCase();

    const resposta = (dados, status = 200) => new Response(
        JSON.stringify(dados),
        {
            status,
            headers: { "Content-Type": "application/json" }
        }
    );

    const erro = (detail, status = 422) =>
        resposta({ detail }, status);

    const camposID = {
        livros: "id_livro",
        leitores: "id_leitor",
        emprestimos: "id_emprestimo"
    };

    if (!Object.hasOwn(camposID, tipo) || extra.length) {
        return erro("Rota inexistente.", 404);
    }

    const lista = estado[tipo];
    const campoID = camposID[tipo];
    const id = Number(segmento);
    const registro = lista.find(r => r[campoID] === id);

    const disponivel = (livro, ignorar = null) =>
        !estado.emprestimos.some(e =>
            e.id_livro === livro &&
            !e.data_devolucao &&
            e.id_emprestimo !== ignorar
        );

    function formatar(r) {

        if (tipo === "livros") {
            return {
                ...r,
                disponivel: disponivel(r.id_livro)
            };
        }

        if (tipo === "emprestimos") {
            return {
                ...r,
                livro: estado.livros.find(
                    l => l.id_livro === r.id_livro
                )?.titulo,
                leitor: estado.leitores.find(
                    l => l.id_leitor === r.id_leitor
                )?.nome
            };
        }

        return r;
    }

    function salvar(dados, status = 200) {

        sessionStorage.setItem(
            DEMO_KEY,
            JSON.stringify(estado)
        );

        return resposta(dados, status);
    }

    /* LISTAGEM E CONSULTAS */

    if (metodo === "GET" && !acao) {

        if (!segmento) {
            return resposta(lista.map(formatar));
        }

        if (tipo === "livros" && segmento === "disponiveis") {

            return resposta(
                lista.filter(
                    l => disponivel(l.id_livro)
                ).map(formatar)
            );
        }

        if (tipo === "emprestimos" && segmento === "atrasados") {

            return resposta(lista.filter(e =>
                !e.data_devolucao &&
                e.data_prevista < demoData()
            ).map(e => ({
                ...formatar(e),
                dias_atraso: Math.round(
                    (Date.parse(demoData()) -
                    Date.parse(e.data_prevista)) / 86400000
                )
            })));
        }

        return registro
            ? resposta(formatar(registro))
            : erro("Registro não encontrado.", 404);
    }

    /* EXCLUSÃO */

    if (metodo === "DELETE" && segmento && !acao) {

        if (!registro) {
            return erro("Registro não encontrado.", 404);
        }

        if (tipo !== "emprestimos" &&
            estado.emprestimos.some(e => e[campoID] === id)) {

            return erro(
                "Este registro possui histórico de empréstimos.",
                409
            );
        }

        lista.splice(lista.indexOf(registro), 1);

        return salvar({
            mensagem: "Registro excluído com sucesso!",
            [campoID]: id
        });
    }

    let dados;

    try {
        dados = JSON.parse(opcoes.body || "{}");

        if (!dados || typeof dados !== "object" ||
            Array.isArray(dados)) throw new Error();

    } catch {
        return erro("Dados inválidos.");
    }

    function dataValida(data) {

        if (typeof data !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;

        const d = new Date(data + "T00:00:00Z");

        return !isNaN(d) &&
            d.toISOString().slice(0, 10) === data &&
            !data.startsWith("0000");
    }

    /* DEVOLUÇÃO */

    if (tipo === "emprestimos" &&
        metodo === "PATCH" &&
        acao === "devolucao") {

        if (!registro) {
            return erro("Empréstimo não encontrado.", 404);
        }

        if (registro.data_devolucao) {
            return erro("Empréstimo já devolvido.", 409);
        }

        if (!dataValida(dados.data_devolucao) ||
            dados.data_devolucao < registro.data_emprestimo) {

            return erro("Data de devolução inválida.");
        }

        registro.data_devolucao = dados.data_devolucao;

        return salvar({
            mensagem: "Devolução registrada com sucesso!"
        });
    }

    /* CADASTRO E EDIÇÃO */

    const criando = metodo === "POST" && !segmento;
    const editando = metodo === "PUT" && Boolean(segmento);

    if ((!criando && !editando) || acao) {
        return erro("Rota inexistente.", 404);
    }

    if (editando && !registro) {
        return erro("Registro não encontrado.", 404);
    }

    let novo;

    const texto = v =>
        typeof v === "string" ? v.trim() : "";

    if (tipo === "livros") {

        novo = {
            titulo: texto(dados.titulo),
            autor: texto(dados.autor),
            isbn: texto(dados.isbn),
            categoria: texto(dados.categoria),
            imagem: texto(dados.imagem) || null,
            ano_publicacao: Number(dados.ano_publicacao)
        };

        if (!novo.titulo || novo.titulo.length > 150 ||
            !novo.autor || novo.autor.length > 120 ||
            novo.isbn.length > 13 ||
            novo.categoria.length > 60 ||
            (novo.imagem?.length || 0) > 2048 ||
            !Number.isInteger(novo.ano_publicacao) ||
            novo.ano_publicacao <= 0) {

            return erro("Dados do livro inválidos.");
        }

    } else if (tipo === "leitores") {

        novo = {
            nome: texto(dados.nome),
            email: texto(dados.email),
            telefone: texto(dados.telefone),
            data_cadastro: registro?.data_cadastro || demoData()
        };

        if (!novo.nome || novo.nome.length > 120 ||
            novo.email.length > 150 ||
            !/^\S+@\S+\.\S+$/.test(novo.email) ||
            novo.telefone.length > 20) {

            return erro("Dados do leitor inválidos.");
        }

        if (lista.some(l =>
            l.email.toLowerCase() === novo.email.toLowerCase() &&
            l.id_leitor !== registro?.id_leitor)) {

            return erro("E-mail já cadastrado.", 409);
        }

    } else {

        novo = {
            id_livro: Number(dados.id_livro),
            id_leitor: Number(dados.id_leitor),
            data_emprestimo: dados.data_emprestimo,
            data_prevista: dados.data_prevista,
            data_devolucao: null
        };

        if (registro?.data_devolucao) {
            return erro("Empréstimo já devolvido.", 409);
        }

        if (!estado.livros.some(l =>
            l.id_livro === novo.id_livro) ||
            !estado.leitores.some(l =>
            l.id_leitor === novo.id_leitor)) {

            return erro("Livro ou leitor não encontrado.", 404);
        }

        if (!dataValida(novo.data_emprestimo) ||
            !dataValida(novo.data_prevista) ||
            novo.data_prevista <= novo.data_emprestimo) {

            return erro("Datas inválidas.");
        }

        if (!disponivel(
            novo.id_livro,
            registro?.id_emprestimo
        )) {

            return erro(
                "Este livro já possui um empréstimo em aberto.",
                409
            );
        }
    }

    const novoID = criando
        ? estado.proximo[tipo]++
        : id;

    novo[campoID] = novoID;

    if (criando) {
        lista.push(novo);
    } else {
        lista[lista.indexOf(registro)] = novo;
    }

    return salvar({
        mensagem: "Registro salvo com sucesso!",
        [campoID]: novoID
    }, criando ? 201 : 200);
}