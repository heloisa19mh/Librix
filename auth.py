import os
import secrets
import hashlib

from contextlib import contextmanager

import psycopg

from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    HTTPException,
    Request,
    Response,
    Depends,
    Header
)
from pydantic import BaseModel, Field, SecretStr
from pwdlib import PasswordHash

from database import conectar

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

SEM_CACHE = {"Cache-Control": "no-store"}


class Login(BaseModel):
    usuario: str = Field(min_length=1, max_length=120)
    senha: SecretStr = Field(min_length=1, max_length=256)


@contextmanager
def banco_auth():
    try:
        with conectar() as conexao:
            yield conexao

    except psycopg.Error as erro:
        print("Erro no banco de autenticação:", type(erro).__name__)

        raise HTTPException(
            status_code=503,
            detail="Autenticação temporariamente indisponível",
            headers=SEM_CACHE
        ) from None


def hash_token(token):
    return hashlib.sha256(token.encode()).hexdigest()


def sessao_atual(request: Request):
    token = request.cookies.get(COOKIE)

    if not token:
        return None

    with banco_auth() as conexao:
        sessao = conexao.execute(
            """
            SELECT csrf, expira
            FROM auth_sessao
            WHERE token_hash = %s
            AND expira > CURRENT_TIMESTAMP
            """,
            (hash_token(token),)
        ).fetchone()

    if not sessao:
        return None

    return {
        "csrf": sessao[0],
        "expira": sessao[1]
    }


def exigir_admin(request: Request, response: Response):
    sessao = sessao_atual(request)

    if not sessao:
        raise HTTPException(
            status_code=401,
            detail="Acesso administrativo necessário",
            headers=SEM_CACHE
        )

    if request.method not in ("GET", "HEAD", "OPTIONS"):
        csrf = request.headers.get("X-CSRF-Token", "")

        if not secrets.compare_digest(
            csrf.encode(),
            sessao["csrf"].encode()
        ):
            raise HTTPException(
                status_code=403,
                detail="Requisição não autorizada",
                headers=SEM_CACHE
            )

    response.headers["Cache-Control"] = "no-store"

    return sessao


def registrar_tentativa():
    with banco_auth() as conexao:
        conexao.execute(
            "SELECT pg_advisory_xact_lock(112233, 1)"
        )

        conexao.execute(
            """
            DELETE FROM auth_tentativa
            WHERE criada_em <=
                clock_timestamp() - INTERVAL '60 seconds'
            """
        )

        quantidade = conexao.execute(
            "SELECT COUNT(*) FROM auth_tentativa"
        ).fetchone()[0]

        if quantidade >= 8:
            raise HTTPException(
                status_code=429,
                detail="Muitas tentativas. Aguarde um minuto.",
                headers={
                    "Cache-Control": "no-store",
                    "Retry-After": "60"
                }
            )

        conexao.execute(
            """
            INSERT INTO auth_tentativa (criada_em)
            VALUES (clock_timestamp())
            """
        )


@router.post("/login")
def login(
    dados: Login,
    request: Request,
    response: Response,
    x_librix_request: str = Header(...)
):
    if x_librix_request != "1":
        raise HTTPException(
            status_code=403,
            headers=SEM_CACHE
        )

    if not ADMIN_USER or not ADMIN_PASSWORD_HASH:
        raise HTTPException(
            status_code=503,
            detail="Autenticação não configurada",
            headers=SEM_CACHE
        )

    registrar_tentativa()

    try:
        senha_valida = password_hash.verify(
            dados.senha.get_secret_value(),
            ADMIN_PASSWORD_HASH
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Autenticação indisponível",
            headers=SEM_CACHE
        ) from None

    usuario_valido = secrets.compare_digest(
        dados.usuario.encode(),
        ADMIN_USER.encode()
    )

    if not usuario_valido or not senha_valida:
        raise HTTPException(
            status_code=401,
            detail="Usuário ou senha incorretos",
            headers=SEM_CACHE
        )

    token = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(32)

    with banco_auth() as conexao:
        conexao.execute(
            "SELECT pg_advisory_xact_lock(112233, 2)"
        )

        conexao.execute(
            """
            DELETE FROM auth_sessao
            WHERE expira <= CURRENT_TIMESTAMP
            """
        )

        token_anterior = request.cookies.get(COOKIE)

        if token_anterior:
            conexao.execute(
                """
                DELETE FROM auth_sessao
                WHERE token_hash = %s
                """,
                (hash_token(token_anterior),)
            )

        conexao.execute(
            """
            DELETE FROM auth_sessao
            WHERE token_hash IN (
                SELECT token_hash
                FROM auth_sessao
                ORDER BY criada_em DESC, token_hash DESC
                OFFSET 19
            )
            """
        )

        conexao.execute(
            """
            INSERT INTO auth_sessao
                (token_hash, csrf, expira)
            VALUES (
                %s,
                %s,
                CURRENT_TIMESTAMP
                    + (%s * INTERVAL '1 second')
            )
            """,
            (
                hash_token(token),
                csrf,
                DURACAO_SESSAO
            )
        )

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
    token = request.cookies.get(COOKIE)

    if token:
        with banco_auth() as conexao:
            conexao.execute(
                """
                DELETE FROM auth_sessao
                WHERE token_hash = %s
                """,
                (hash_token(token),)
            )

    response.delete_cookie(
        key=COOKIE,
        path="/",
        httponly=True,
        secure=COOKIE_SEGURO,
        samesite="strict"
    )

    response.headers["Cache-Control"] = "no-store"

    return {"autenticado": False}