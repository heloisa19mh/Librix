from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from datetime import date

from psycopg.errors import(
    ForeignKeyViolation,
    UniqueViolation,
    CheckViolation
)

from database import conectar

router= APIRouter(
    prefix="/emprestimos",
    tags=["Empréstimos"]
)



class EmprestimoCriar(BaseModel):
    id_livro: int= Field (gt=0)
    id_leitor: int= Field (gt=0)
    data_emprestimo: date
    data_prevista: date


class DevolucaoCriar(BaseModel):
    data_devolucao: date



@router.get("")

def listar_emprestimos():
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT
                    e.id_emprestimo,
                    e.id_livro,
                    l.titulo AS livro,
                    e.id_leitor,
                    r.nome AS leitor,
                    e.data_emprestimo,
                    e.data_prevista,
                    e.data_devolucao
                FROM emprestimo e
                INNER JOIN livro l
                    ON e.id_livro = l.id_livro
                INNER JOIN leitor r
                    ON e.id_leitor = r.id_leitor
                ORDER BY e.id_emprestimo;
            """)
            emprestimos= cursor.fetchall()

            colunas= [
                coluna.name
                for coluna in cursor.description
            ]

            resultado= [
                dict(zip(colunas, emprestimo))
                for emprestimo in emprestimos
            ]

    return resultado



@router.get("/atrasados")
def listar_emprestimos_atrasados():
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT
                    e.id_emprestimo,
                    e.id_livro,
                    l.titulo AS livro,
                    e.id_leitor,
                    r.nome AS leitor,
                    e.data_emprestimo,
                    e.data_prevista,
                    CURRENT_DATE - e.data_prevista
                        AS dias_atraso
                FROM emprestimo e
                INNER JOIN livro l
                    ON e.id_livro = l.id_livro
                INNER JOIN leitor r
                    ON e.id_leitor = r.id_leitor
                WHERE e.data_devolucao IS NULL
                  AND e.data_prevista < CURRENT_DATE
                ORDER BY e.data_prevista;
            """)

            emprestimos = cursor.fetchall()

            colunas = [
                coluna.name
                for coluna in cursor.description
            ]

            resultado = [
                dict(zip(colunas, emprestimo))
                for emprestimo in emprestimos
            ]

    return resultado


@router.get("/{id_emprestimo}")

def buscar_emprestimo(id_emprestimo: int):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT
                    e.id_emprestimo,
                    e.id_livro,
                    l.titulo AS livro,
                    e.id_leitor,
                    r.nome AS leitor,
                    e.data_emprestimo,
                    e.data_prevista,
                    e.data_devolucao
                FROM emprestimo e
                INNER JOIN livro l
                    ON e.id_livro = l.id_livro
                INNER JOIN leitor r
                    ON e.id_leitor = r.id_leitor
                WHERE e.id_emprestimo = %s;
            """, (id_emprestimo,))

            emprestimo= cursor.fetchone()

            if emprestimo is None:
                raise HTTPException(
                    status_code=404,
                    detail="Empréstimo não encontrado"
                )

            colunas= [
                coluna.name
                for coluna in cursor.description
            ]

            resultado= dict(zip(colunas,emprestimo))

        return resultado


@router.post("", status_code=201)

def cadastrar_emprestimo(emprestimo: EmprestimoCriar):

    if emprestimo.data_prevista <= emprestimo.data_emprestimo:
        raise HTTPException(
            status_code=422,
            detail="A data prevista deve ser posterior à data do empréstimo"
        )

    try:
        with conectar() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    INSERT INTO emprestimo (
                        id_livro,
                        id_leitor,
                        data_emprestimo,
                        data_prevista
                    )
                    VALUES (%s, %s, %s, %s)
                    RETURNING id_emprestimo;
                """, (
                    emprestimo.id_livro,
                    emprestimo.id_leitor,
                    emprestimo.data_emprestimo,
                    emprestimo.data_prevista
                ))

                id_novo= cursor.fetchone()[0]

                conexao.commit()

    except ForeignKeyViolation:
        raise HTTPException(
            status_code=404,
            detail="Livro ou leitor não encontrado"
        )

    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Este livro já possui um empréstimo em aberto"
        )

    except CheckViolation:
        raise HTTPException(
            status_code=422,
            detail="As datas do empréstimo são inválidas"
        )

    return {
        "mensagem": "Empréstimo registrado com sucesso!",
        "id_emprestimo": id_novo
    }



@router.patch("/{id_emprestimo}/devolucao")
def registrar_devolucao(
    id_emprestimo: int,
    devolucao: DevolucaoCriar
):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT data_emprestimo, data_devolucao
                FROM emprestimo
                WHERE id_emprestimo = %s
                FOR UPDATE;
            """, (id_emprestimo,))

            emprestimo = cursor.fetchone()

            if emprestimo is None:
                raise HTTPException(
                    status_code=404,
                    detail="Empréstimo não encontrado"
                )

            data_emprestimo, data_anterior = emprestimo

            if data_anterior is not None:
                raise HTTPException(
                    status_code=409,
                    detail="Este empréstimo já foi devolvido"
                )

            if devolucao.data_devolucao < data_emprestimo:
                raise HTTPException(
                    status_code=422,
                    detail="A devolução não pode ser anterior ao empréstimo"
                )

            cursor.execute("""
                UPDATE emprestimo
                SET data_devolucao = %s
                WHERE id_emprestimo = %s;
            """, (
                devolucao.data_devolucao,
                id_emprestimo
            ))

        conexao.commit()



@router.put("/{id_emprestimo}")
def atualizar_emprestimo(
    id_emprestimo: int,
    emprestimo: EmprestimoCriar
):
    if emprestimo.data_prevista <= emprestimo.data_emprestimo:
        raise HTTPException(
            status_code=422,
            detail="A data prevista deve ser posterior à data do empréstimo"
        )

    try:
        with conectar() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    SELECT data_devolucao
                    FROM emprestimo
                    WHERE id_emprestimo = %s
                    FOR UPDATE;
                """, (id_emprestimo,))

                registro = cursor.fetchone()

                if registro is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Empréstimo não encontrado"
                    )

                if registro[0] is not None:
                    raise HTTPException(
                        status_code=409,
                        detail="Não é possível editar um empréstimo já devolvido"
                    )

                cursor.execute("""
                    UPDATE emprestimo
                    SET id_livro = %s,
                        id_leitor = %s,
                        data_emprestimo = %s,
                        data_prevista = %s
                    WHERE id_emprestimo = %s;
                """, (
                    emprestimo.id_livro,
                    emprestimo.id_leitor,
                    emprestimo.data_emprestimo,
                    emprestimo.data_prevista,
                    id_emprestimo
                ))

                conexao.commit()

    except ForeignKeyViolation:
        raise HTTPException(
            status_code=404,
            detail="Livro ou leitor não encontrado"
        )

    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Este livro já possui um empréstimo em aberto"
        )

    except CheckViolation:
        raise HTTPException(
            status_code=422,
            detail="As datas do empréstimo são inválidas"
        )

    return {
        "mensagem": "Empréstimo atualizado com sucesso!",
        "id_emprestimo": id_emprestimo
    }


@router.delete("/{id_emprestimo}")
def excluir_emprestimo(id_emprestimo: int):
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                DELETE FROM emprestimo
                WHERE id_emprestimo = %s
                RETURNING id_emprestimo;
            """, (id_emprestimo,))

            emprestimo = cursor.fetchone()

            if emprestimo is None:
                raise HTTPException(
                    status_code=404,
                    detail="Empréstimo não encontrado"
                )

            conexao.commit()

    return {
        "mensagem": "Empréstimo excluído com sucesso!",
        "id_emprestimo": id_emprestimo
    }

    return {
        "mensagem": "Devolução registrada com sucesso!",
        "id_emprestimo": id_emprestimo,
        "data_devolucao": devolucao.data_devolucao
    }

