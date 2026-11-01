from fastapi import FastAPI
from routers import livros, leitores, emprestimos

app = FastAPI(
    title="Librix API",
    description="API REST para gerenciamento de bibliotecas, livros, leitores e empréstimos.",
    version="1.0.0"
)

app.include_router(livros.router)
app.include_router(leitores.router)
app.include_router(emprestimos.router)


@app.get("/")
def inicio():
    return {"mensagem": "Bem-vindo ao Librix!"}