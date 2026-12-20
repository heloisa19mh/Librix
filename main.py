from pathlib import Path

from fastapi import FastAPI, Depends, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, RedirectResponse

from routers import livros, leitores, emprestimos
import auth
import seo

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"

PRODUCAO = auth.COOKIE_SEGURO

app = FastAPI(
    title="Librix API",
    description="API REST para gerenciamento de bibliotecas, livros, leitores e empréstimos.",
    version="1.0.0",
    docs_url=None if PRODUCAO else "/docs",
    redoc_url=None if PRODUCAO else "/redoc",
    openapi_url=None if PRODUCAO else "/openapi.json"
)


@app.middleware("http")
async def proteger_respostas(request: Request, call_next):

    resposta = await call_next(request)

    resposta.headers["X-Content-Type-Options"] = "nosniff"
    resposta.headers["X-Frame-Options"] = "DENY"
    resposta.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

    caminho = request.url.path

    rotas_privadas = (
        "/auth",
        "/livros",
        "/leitores",
        "/emprestimos",
        "/docs",
        "/redoc",
        "/openapi.json",
        "/health"
    )

    if any(
        caminho == rota or caminho.startswith(rota + "/")
        for rota in rotas_privadas
    ):
        resposta.headers["Cache-Control"] = "no-store"
        resposta.headers["X-Robots-Tag"] = "noindex"

    return resposta


app.include_router(
    livros.router,
    dependencies=[Depends(auth.exigir_admin)]
)

app.include_router(
    leitores.router,
    dependencies=[Depends(auth.exigir_admin)]
)

app.include_router(
    emprestimos.router,
    dependencies=[Depends(auth.exigir_admin)]
)

app.include_router(auth.router)
app.include_router(seo.router)


@app.get("/health", include_in_schema=False)
def health():
    return {"status": "ok"}


@app.api_route("/", methods=["GET", "HEAD"], include_in_schema=False)
def inicio():
    return seo.pagina_inicio(FRONTEND_DIR / "index.html")

@app.api_route("/frontend/index.html", methods=["GET", "HEAD"], include_in_schema=False)
def redirecionar_inicio():
    return RedirectResponse("/", status_code=301)


app.mount(
    "/frontend",
    StaticFiles(directory=FRONTEND_DIR),
    name="frontend"
)