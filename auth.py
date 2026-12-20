import os
import secrets
import time

from collections import deque
from threading import Lock

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, Request
from fastapi import Response, Depends, Header
from pydantic import BaseModel, Field, SecretStr
from pwdlib import PasswordHash

load_dotenv()

router = APIRouter(
    prefix="/auth",
    tags=["Autenticação"]
)

ADMIN_USER = os.getenv("ADMIN_USER", "")
ADMIN_PASSWORD_HASH = os.getenv("ADMIN_PASSWORD_HASH", "")

COOKIE = "librix_session"
DURACAO_SESSAO = 3600

COOKIE_SEGURO = (
    os.getenv("APP_ENV", "production") != "development"
)

password_hash = PasswordHash.recommended()

sessoes = {}
tentativas = deque()
lock = Lock()


class Login(BaseModel):
    usuario: str = Field(min_length=1, max_length=120)
    senha: SecretStr = Field(min_length=1, max_length=256)


def sessao_atual(request: Request):
    token = request.cookies.get(COOKIE)
    
    print("Cookie recebido:", bool(token))
    print("Cookie seguro:", COOKIE_SEGURO)
    print("Sessões armazenadas:", len(sessoes))
    print("Sessão reconhecida:", bool(token and token in sessoes))

    if not token:
        return None

    with lock:
        sessao = sessoes.get(token)

        if not sessao:
            return None

        if sessao["expira"] <= time.monotonic():
            sessoes.pop(token, None)
            return None

        return sessao


def exigir_admin(
    request: Request,
    response: Response
):
    sessao = sessao_atual(request)

    if not sessao:
        raise HTTPException(
            status_code=401,
            detail="Acesso administrativo necessário"
        )

    if request.method not in ("GET", "HEAD", "OPTIONS"):
        csrf = request.headers.get("X-CSRF-Token", "")

        if not secrets.compare_digest(
            csrf.encode(),
            sessao["csrf"].encode()
        ):
            raise HTTPException(
                status_code=403,
                detail="Requisição não autorizada"
            )

    response.headers["Cache-Control"] = "no-store"

    return sessao


@router.post("/login")
def login(
    dados: Login,
    request: Request,
    response: Response,
    x_librix_request: str = Header(...)
):
    if x_librix_request != "1":
        raise HTTPException(status_code=403)

    if not ADMIN_USER or not ADMIN_PASSWORD_HASH:
        raise HTTPException(
            status_code=503,
            detail="Autenticação não configurada"
        )

    agora = time.monotonic()

    with lock:
        while tentativas and tentativas[0] <= agora - 60:
            tentativas.popleft()

        if len(tentativas) >= 8:
            raise HTTPException(
                status_code=429,
                detail="Muitas tentativas. Aguarde um minuto."
            )

        tentativas.append(agora)

    try:
        senha_valida = password_hash.verify(
            dados.senha.get_secret_value(),
            ADMIN_PASSWORD_HASH
        )
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Autenticação indisponível"
        ) from None

    usuario_valido = secrets.compare_digest(
        dados.usuario.encode(),
        ADMIN_USER.encode()
    )

    if not usuario_valido or not senha_valida:
        raise HTTPException(
            status_code=401,
            detail="Usuário ou senha incorretos"
        )

    token = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(32)

    with lock:
        for chave in list(sessoes):
            if sessoes[chave]["expira"] <= time.monotonic():
                sessoes.pop(chave, None)

        sessoes.pop(request.cookies.get(COOKIE), None)

        if len(sessoes) >= 20:
            sessoes.pop(next(iter(sessoes)))

        sessoes[token] = {
            "csrf": csrf,
            "expira": time.monotonic() + DURACAO_SESSAO
        }

    response.set_cookie(
        key=COOKIE,
        value=token,
        httponly=True,
        secure=COOKIE_SEGURO,
        samesite="strict",
        max_age=DURACAO_SESSAO,
        path="/"
    )

    response.headers["Cache-Control"] = "no-store"

    return {
        "autenticado": True,
        "csrf": csrf
    }


@router.get("/sessao")
def verificar_sessao(
    request: Request,
    response: Response
):
    response.headers["Cache-Control"] = "no-store"

    sessao = sessao_atual(request)

    if not sessao:
        return {"autenticado": False}

    return {
        "autenticado": True,
        "csrf": sessao["csrf"]
    }


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    sessao=Depends(exigir_admin)
):
    with lock:
        sessoes.pop(request.cookies.get(COOKIE), None)

    response.delete_cookie(
        key=COOKIE,
        path="/",
        httponly=True,
        secure=COOKIE_SEGURO,
        samesite="strict"
    )

    return {"autenticado": False}