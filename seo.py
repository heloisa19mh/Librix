import os
import json

from html import escape
from pathlib import Path
from dotenv import load_dotenv
from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse, PlainTextResponse, Response

load_dotenv(Path(__file__).resolve().parent / ".env")

router = APIRouter()

PUBLIC_URL = os.getenv(
    "PUBLIC_URL",
    "http://127.0.0.1:8000"
).rstrip("/")

if os.getenv("APP_ENV") == "production":
    if not PUBLIC_URL.startswith("https://"):
        raise RuntimeError(
            "Configure PUBLIC_URL com a URL HTTPS do Librix."
        )

GITHUB_URL = "https://github.com/heloisa19mh/Librix"

DESCRICAO = (
    "Librix é um sistema de gestão de bibliotecas "
    "para gerenciamento de livros, leitores, "
    "empréstimos e devoluções."
)


@router.get("/robots.txt", include_in_schema=False)
def robots():

    conteudo = f"""User-agent: *
Allow: /
Disallow: /auth
Disallow: /livros
Disallow: /leitores
Disallow: /emprestimos
Disallow: /docs
Disallow: /redoc
Disallow: /openapi.json
Disallow: /health

Sitemap: {PUBLIC_URL}/sitemap.xml
"""

    return PlainTextResponse(conteudo)


@router.get("/sitemap.xml", include_in_schema=False)
def sitemap():

    caminhos = ["/", *PAGINAS.keys()]

    urls = "\n".join(
        f"<url><loc>{escape(PUBLIC_URL + caminho)}</loc></url>"
        for caminho in caminhos
    )

    conteudo = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    {urls}
</urlset>"""

    return Response(
        content=conteudo,
        media_type="application/xml"
    )


def pagina_inicio(arquivo):

    html = arquivo.read_text(encoding="utf-8")

    dados = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": f"{PUBLIC_URL}/#website",
                "name": "Librix",
                "url": f"{PUBLIC_URL}/",
                "inLanguage": "pt-BR"
            },
            {
                "@type": "SoftwareApplication",
                "@id": f"{PUBLIC_URL}/#software",
                "name": "Librix",
                "url": f"{PUBLIC_URL}/",
                "description": DESCRICAO,
                "applicationCategory": "BusinessApplication",
                "operatingSystem": "Web",
                "sameAs": [GITHUB_URL]
            }
        ]
    }

    canonical = (
        f'<link rel="canonical" href="{escape(PUBLIC_URL)}/">'
    )

    json_ld = (
        '<script type="application/ld+json">'
        + json.dumps(dados, ensure_ascii=False).replace("<", "\\u003c")
        + '</script>'
    )

    html = html.replace("<!-- SEO_CANONICAL -->", canonical)
    html = html.replace("<!-- SEO_JSON_LD -->", json_ld)

    return HTMLResponse(html)

PAGINAS = {
    "/funcionalidades": {
        "titulo": "Funcionalidades do Librix",
        "descricao": "Conheça os recursos de gestão de bibliotecas do Librix.",
        "secoes": [
            (
                "Acervo digital",
                "Pesquise, cadastre, edite e organize livros e categorias."
            ),
            (
                "Gestão de leitores",
                "Gerencie os cadastros de leitores da biblioteca."
            ),
            (
                "Empréstimos e devoluções",
                "Registre empréstimos, acompanhe prazos e controle devoluções."
            ),
            (
                "Painel administrativo",
                "Acompanhe indicadores de disponibilidade e circulação do acervo."
            ),
            (
                "Demonstração interativa",
                "Experimente o Librix utilizando dados fictícios."
            )
        ]
    },
    "/sobre": {
        "titulo": "Sobre o Librix",
        "descricao": "Conheça o projeto e as tecnologias utilizadas no Librix.",
        "secoes": [
            (
                "O projeto",
                "O Librix é um sistema de gestão de bibliotecas desenvolvido para facilitar a organização e o controle de acervos."
            ),
            (
                "Tecnologias",
                "O sistema utiliza Python, FastAPI, PostgreSQL, HTML, CSS e JavaScript."
            )
        ]
    },
    "/faq": {
        "titulo": "Perguntas frequentes",
        "descricao": "Conheça as respostas para as principais dúvidas sobre o Librix.",
        "secoes": [
            (
                "O que é o Librix?",
                "Um sistema de gestão de bibliotecas, leitores, empréstimos e devoluções."
            ),
            (
                "Preciso de senha para experimentar o Librix?",
                "Não. O modo demonstração permite explorar o sistema sem acesso administrativo."
            ),
            (
                "A demonstração altera os dados administrativos?",
                "Não. A demonstração utiliza dados fictícios separados do banco administrativo."
            ),
            (
                "O Librix funciona no celular?",
                "Sim. A interface foi desenvolvida com design responsivo."
            ),
            (
                "Quais tecnologias foram utilizadas?",
                "Python, FastAPI, PostgreSQL, HTML, CSS e JavaScript."
            )
        ]
    }
}


@router.api_route("/funcionalidades", methods=["GET", "HEAD"], include_in_schema=False)
@router.api_route("/sobre", methods=["GET", "HEAD"], include_in_schema=False)
@router.api_route("/faq", methods=["GET", "HEAD"], include_in_schema=False)
def pagina_publica(request: Request):

    caminho = request.url.path
    pagina = PAGINAS[caminho]
    titulo = pagina["titulo"]
    descricao = pagina["descricao"]
    url = PUBLIC_URL + caminho

    secoes = "".join(
        f"<section><h2>{escape(h)}</h2><p>{escape(p)}</p></section>"
        for h, p in pagina["secoes"]
    )

    dados = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Início",
                        "item": PUBLIC_URL + "/"
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": titulo,
                        "item": url
                    }
                ]
            }
        ]
    }

    if caminho == "/faq":
        dados["@graph"].append({
            "@type": "FAQPage",
            "url": url,
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": pergunta,
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": resposta
                    }
                }
                for pergunta, resposta in pagina["secoes"]
            ]
        })

    if caminho == "/funcionalidades":
        dados["@graph"].append({
            "@type": "Service",
            "name": "Demonstração interativa do Librix",
            "serviceType": "Demonstração de software de gestão de bibliotecas",
            "url": url,
            "description": "Experimente o Librix utilizando dados fictícios."
        })

    json_ld = json.dumps(
        dados,
        ensure_ascii=False
    ).replace("<", "\\u003c")

    return HTMLResponse(f"""<!DOCTYPE html>
<html lang="pt-BR" data-theme="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{escape(titulo)} | Librix</title>
    <meta name="description" content="{escape(descricao)}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="{escape(url)}">
    <link rel="icon" href="/frontend/marca.svg">
    <link rel="stylesheet" href="/frontend/seo.css">
    <script type="application/ld+json">{json_ld}</script>
</head>

<body>
    <header>
        <a class="marca" href="/">
            Librix
        </a>

        <nav aria-label="Navegação principal">
            <a href="/funcionalidades">Funcionalidades</a>
            <a href="/sobre">Sobre</a>
            <a href="/faq">FAQ</a>
        </nav>
    </header>

    <main>
        <nav class="breadcrumb" aria-label="Localização">
            <a href="/">Início</a>
            <span> / </span>
            <span aria-current="page">{escape(titulo)}</span>
        </nav>

        <h1>{escape(titulo)}</h1>
        <p class="descricao">{escape(descricao)}</p>

        {secoes}

        <a class="acao" href="/#painel">Experimentar o Librix</a>
    </main>

    <footer>
        <a href="{escape(GITHUB_URL)}">Ver repositório no GitHub</a>
    </footer>

    <script>
        try {{
            if (localStorage.getItem("folhas-tema") === "light") {{
                document.documentElement.dataset.theme = "light";
            }}
        }} catch (e) {{}}
    </script>
</body>
</html>""")