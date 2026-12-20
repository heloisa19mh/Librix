
import json
import time
import unicodedata

from urllib.parse import urlencode
from urllib.request import urlopen

from database import conectar


def normalizar(texto):
    texto = unicodedata.normalize("NFKD", texto)
    texto = "".join(
        c for c in texto
        if not unicodedata.combining(c)
    )

    return "".join(
        c for c in texto.lower()
        if c.isalnum()
    )



def buscar_capa(titulo, autor):
    alternativas = {
        "Capitães de Areia": (
            "Capitães da Areia", "Jorge Amado"
        ),
        "São Bernardo": (
            "S. Bernardo", "Graciliano Ramos"
        ),
        "Assassinato no Expresso do Oriente": (
            "Murder on the Orient Express", "Agatha Christie"
        ),
        "E Não Sobrou Nenhum": (
            "And Then There Were None", "Agatha Christie"
        ),
        "O Código Da Vinci": (
            "The Da Vinci Code", "Dan Brown"
        ),
        "O Programador Pragmático": (
            "The Pragmatic Programmer", "Andrew Hunt"
        ),
        "Código Limpo": (
            "Clean Code", "Robert C. Martin"
        ),
        "O Mágico de Oz": (
            "The Wonderful Wizard of Oz", "L. Frank Baum"
        )
    }

    titulo_busca, autor_busca = alternativas.get(
        titulo, (titulo, autor)
    )

    parametros = urlencode({
        "title": titulo_busca,
        "author": autor_busca,
        "fields": "title,author_name,cover_i",
        "limit": 20
    })

    url = (
        "https://openlibrary.org/search.json?"
        + parametros
    )

    with urlopen(url, timeout=20) as resposta:
        dados = json.load(resposta)

    for resultado in dados.get("docs", []):
        capa = resultado.get("cover_i")

        titulo_correto = (
            normalizar(resultado.get("title", ""))
            == normalizar(titulo_busca)
        )

        autor_correto = any(
            normalizar(nome) == normalizar(autor_busca)
            for nome in resultado.get("author_name", [])
        )

        if capa and titulo_correto and autor_correto:
            return (
                f"https://covers.openlibrary.org/"
                f"b/id/{capa}-L.jpg?default=false"
            )

    return None


def atualizar_capas():
    with conectar() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                SELECT id_livro, titulo, autor
                FROM livro
                WHERE imagem IS NULL
                  AND titulo <> 'string'
                ORDER BY id_livro;
            """)

            livros = cursor.fetchall()

    atualizados = 0
    pendentes = 0

    for id_livro, titulo, autor in livros:
        print(f"Buscando: {titulo}")

        try:
            imagem = buscar_capa(titulo, autor)

            if imagem:
                with conectar() as conexao:
                    with conexao.cursor() as cursor:
                        cursor.execute("""
                            UPDATE livro
                            SET imagem = %s
                            WHERE id_livro = %s
                              AND imagem IS NULL;
                        """, (imagem, id_livro))

                    conexao.commit()

                atualizados += 1
                print("Capa encontrada!")

            else:
                pendentes += 1
                print("Capa não encontrada.")

        except Exception as erro:
            pendentes += 1
            print(f"Erro: {erro}")

        time.sleep(1.5)

    print("\n=== RESULTADO ===")
    print(f"Capas atualizadas: {atualizados}")
    print(f"Livros pendentes: {pendentes}")


if __name__ == "__main__":
    atualizar_capas()
