from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from psycopg.errors import UniqueViolation, ForeignKeyViolation
from database import conectar

router= APIRouter(
    prefix="/livros",
    tags=["Livros"]
)

class LivroCriar(BaseModel):
    titulo: str = Field(min_length=1, max_length=150)
    autor: str = Field(min_length=1, max_length=120)
    isbn: str | None = Field(default=None, max_length=13)
    ano_publicacao: int = Field(gt=0)
    categoria: str | None = Field(default=None, max_length=60)
    imagem: str | None = Field(default=None, max_length=2048)





@router.get("")
def listar_livros():
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT
                    l.id_livro,
                    l.titulo,
                    l.autor,
                    l.isbn,
                    l.ano_publicacao,
                    l.categoria,
                    l.imagem,
                    NOT EXISTS (
                        SELECT 1
                        FROM emprestimo e
                        WHERE e.id_livro = l.id_livro
                          AND e.data_devolucao IS NULL
                    ) AS disponivel
                FROM livro l
                ORDER BY l.id_livro;
            """)

            livros = cursor.fetchall()

            colunas = [
                coluna.name
                for coluna in cursor.description
            ]

            resultado = [
                dict(zip(colunas, livro))
                for livro in livros
            ]

    return resultado


@router.get("/disponiveis")
def listar_livros_disponiveis():
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT
                    l.id_livro,
                    l.titulo,
                    l.autor,
                    l.isbn,
                    l.ano_publicacao,
                    l.categoria,
                    l.imagem
                FROM livro l
                WHERE NOT EXISTS (
                    SELECT 1
                    FROM emprestimo e
                    WHERE e.id_livro = l.id_livro
                      AND e.data_devolucao IS NULL
                )
                ORDER BY l.id_livro;
            """)

            livros = cursor.fetchall()

            colunas = [
                coluna.name
                for coluna in cursor.description
            ]

            resultado = [
                dict(zip(colunas, livro))
                for livro in livros
            ]

    return resultado



@router.get("/{id_livro}")
def buscar_livro(id_livro: int):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT
                    l.id_livro,
                    l.titulo,
                    l.autor,
                    l.isbn,
                    l.ano_publicacao,
                    l.categoria,
                    l.imagem,
                        NOT EXISTS (
                        SELECT 1
                        FROM emprestimo e
                        WHERE e.id_livro = l.id_livro
                          AND e.data_devolucao IS NULL
                    ) AS disponivel
                FROM livro l
                WHERE l.id_livro = %s;
            """, (id_livro,))

            livro = cursor.fetchone()

            if livro is None:
                raise HTTPException(
                    status_code=404,
                    detail="Livro não encontrado"
                )

            colunas = [
                coluna.name
                for coluna in cursor.description
            ]

            resultado = dict(zip(colunas, livro))

    return resultado




@router.post("", status_code=201)

def cadastrar_livro(livro: LivroCriar):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                INSERT INTO livro (
                    titulo,
                    autor,
                    isbn,
                    ano_publicacao,
                    categoria,
                    imagem
                )
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING id_livro;
            """, (
                livro.titulo,
                livro.autor,
                livro.isbn,
                livro.ano_publicacao,
                livro.categoria,
                livro.imagem
            ))

            id_novo = cursor.fetchone()[0]

        conexao.commit()

    return {
        "mensagem": "Livro cadastrado com sucesso!",
        "id_livro": id_novo
    }



@router.put("/{id_livro}")
def atualizar_livro(id_livro: int, livro: LivroCriar):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                UPDATE livro
                SET titulo = %s,
                    autor = %s,
                    isbn = %s,
                    ano_publicacao = %s,
                    categoria = %s,
                    imagem = CASE
                        WHEN %s THEN %s
                        ELSE imagem
                    END
                WHERE id_livro = %s
                RETURNING id_livro;
            """, (
                livro.titulo,
                livro.autor,
                livro.isbn,
                livro.ano_publicacao,
                livro.categoria,
                "imagem" in livro.model_fields_set,
                livro.imagem,
                id_livro
            ))

            resultado = cursor.fetchone()

            if resultado is None:
                raise HTTPException(
                    status_code=404,
                    detail="Livro não encontrado"
                )

            conexao.commit()

    return {
        "mensagem": "Livro atualizado com sucesso!",
        "id_livro": id_livro
    }



@router.delete("/{id_livro}")

def excluir_livro(id_livro:int):
    try:
        with conectar() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    DELETE FROM livro
                    WHERE id_livro = %s
                    RETURNING id_livro;
                """, (id_livro,))

                resultado= cursor.fetchone()

                if resultado is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Livro não encontrado"
                    )

            conexao.commit()

    except ForeignKeyViolation:
        raise HTTPException(
            status_code=409,
            detail="Não é possível excluir um livro com histórico de empréstimos."
        
        )
    return {
        "mensagem": "Livro excluído com sucesso!",
        "id_livro": id_livro
    }

