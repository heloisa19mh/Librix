from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, EmailStr
from psycopg.errors import UniqueViolation, ForeignKeyViolation
from database import conectar

router= APIRouter(
    prefix="/leitores",
    tags=["Leitores"]
)



class LeitorCriar(BaseModel):
    nome: str= Field(min_length=1, max_length=120)
    email: EmailStr
    telefone: str | None= Field(
        default=None,
        max_length=20
    )



@router.get("")

def listar_leitores():
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT id_leitor, nome, email,
                       telefone, data_cadastro
                FROM leitor
                ORDER BY id_leitor;
            """)

            leitores= cursor.fetchall()

            colunas= [
                coluna.name
                for coluna in cursor.description
            ]

            resultado = [
                dict(zip(colunas,leitor))
                for leitor in leitores
            ]

    return resultado



@router.get("/{id_leitor}")

def buscar_leitor(id_leitor: int):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT id_leitor, nome, email,
                       telefone, data_cadastro
                FROM leitor
                WHERE id_leitor = %s;
            """, (id_leitor,))

            leitor = cursor.fetchone()

            if leitor is None:
                raise HTTPException(
                    status_code=404,
                    detail="Leitor não encontrado"
                )

            colunas = [
                coluna.name
                for coluna in cursor.description
            ]

            resultado = dict(zip(colunas, leitor))

    return resultado



@router.post("", status_code=201)

def cadastrar_leitor(leitor: LeitorCriar):
    try:
        with conectar() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    INSERT INTO leitor (
                        nome,
                        email,
                        telefone
                    )
                    VALUES (%s, %s, %s)
                    RETURNING id_leitor;
                """, (
                    leitor.nome,
                    leitor.email,
                    leitor.telefone
                ))

                id_novo = cursor.fetchone()[0]

            conexao.commit()

    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Este e-mail já está cadastrado"
        )

    return {
        "mensagem": "Leitor cadastrado com sucesso!",
        "id_leitor": id_novo
    }


@router.put("/{id_leitor}")

def atualizar_leitor(id_leitor: int, leitor: LeitorCriar):
    try:
        with conectar() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    UPDATE leitor
                    SET nome = %s,
                        email = %s,
                        telefone = %s
                    WHERE id_leitor = %s
                    RETURNING id_leitor;
                """, (
                    leitor.nome,
                    leitor.email,
                    leitor.telefone,
                    id_leitor
                ))

                resultado = cursor.fetchone()

                if resultado is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Leitor não encontrado"
                    )

            conexao.commit()

    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Este e-mail já está cadastrado"
        )

    return {
        "mensagem": "Leitor atualizado com sucesso!",
        "id_leitor": id_leitor
    }


@router.delete("/{id_leitor}")

def excluir_leitor(id_leitor: int):
    try:
        with conectar() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    DELETE FROM leitor
                    WHERE id_leitor = %s
                    RETURNING id_leitor;
                """, (id_leitor,))

                resultado = cursor.fetchone()

                if resultado is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Leitor não encontrado"
                    )

            conexao.commit()

    except ForeignKeyViolation:
        raise HTTPException(
            status_code=409,
            detail="Não é possível excluir um leitor com histórico de empréstimos"
        )

    return {
        "mensagem": "Leitor excluído com sucesso!",
        "id_leitor": id_leitor
    }
