import re
import sys
import json
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

BASE = (
    sys.argv[1] if len(sys.argv) > 1
    else "http://127.0.0.1:8000"
).rstrip("/")

falhas = []


class SemRedirecionamento(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


opener = urllib.request.build_opener(SemRedirecionamento())


def consultar(caminho):
    try:
        resposta = opener.open(BASE + caminho, timeout=30)
    except urllib.error.HTTPError as erro:
        resposta = erro

    with resposta:
        return (
            resposta.code,
            resposta.headers,
            resposta.read().decode("utf-8", errors="replace")
        )


def verificar(nome, condicao):
    print(f"[{'OK' if condicao else 'ERRO'}] {nome}")

    if not condicao:
        falhas.append(nome)


paginas = ["/", "/funcionalidades", "/sobre", "/faq"]
titulos = []
descricoes = []

for caminho in paginas:
    status, headers, html = consultar(caminho)

    print(f"\nPAGINA: {caminho}")

    verificar("HTTP 200", status == 200)

    verificar(
        "Canonical correto",
        f'rel="canonical" href="{BASE + caminho}"' in html
    )

    verificar(
        "Somente um H1",
        len(re.findall(r"<h1(?:\s|>)", html)) == 1
    )

    verificar(
        "Sem noindex",
        "noindex" not in headers.get("X-Robots-Tag", "").lower()
        and "noindex" not in html.split("</head>")[0].lower()
    )

    titulo = re.search(r"<title>(.*?)</title>", html)

    descricao = re.search(
        r'<meta\s+name="description"\s+content="([^"]+)"',
        html
    )

    titulos.append(titulo.group(1) if titulo else "")
    descricoes.append(descricao.group(1) if descricao else "")

    verificar("Title presente", bool(titulo))
    verificar("Description presente", bool(descricao))

    try:
        schema = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            html,
            re.DOTALL
        )

        dados = json.loads(schema.group(1))

        verificar("JSON-LD valido", bool(dados))

    except (AttributeError, ValueError):
        verificar("JSON-LD valido", False)


verificar(
    "Titulos unicos",
    all(titulos) and len(set(titulos)) == 4
)

verificar(
    "Descricoes unicas",
    all(descricoes) and len(set(descricoes)) == 4
)

status, _, robots = consultar("/robots.txt")

verificar(
    "Robots.txt",
    status == 200
    and "User-agent: *" in robots
    and f"Sitemap: {BASE}/sitemap.xml" in robots
)

status, _, sitemap = consultar("/sitemap.xml")

try:
    xml = ET.fromstring(sitemap)

    urls = {
        loc.text
        for loc in xml.findall(".//{*}loc")
    }

    verificar(
        "Sitemap com quatro URLs",
        status == 200
        and urls == {BASE + p for p in paginas}
    )

except ET.ParseError:
    verificar("Sitemap valido", False)

status, headers, _ = consultar("/frontend/index.html")

verificar(
    "Redirecionamento 301",
    status == 301
    and headers.get("Location") in ("/", BASE + "/")
)

for rota in ["/livros", "/leitores", "/emprestimos"]:
    status, headers, _ = consultar(rota)

    verificar(
        f"Rota protegida: {rota}",
        status == 401
    )

    verificar(
        f"Noindex administrativo: {rota}",
        "noindex" in headers.get("X-Robots-Tag", "").lower()
    )


if falhas:
    print(f"\nTOTAL DE FALHAS: {len(falhas)}")
    sys.exit(1)
else:
    print("\nTODOS OS TESTES AUTOMATIZADOS PASSARAM!")