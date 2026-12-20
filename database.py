import os

import psycopg
from dotenv import load_dotenv

load_dotenv()


def conectar():
    database_url = os.getenv("DATABASE_URL")

    # Conexão com o PostgreSQL online
    if database_url:
        return psycopg.connect(
            database_url,
            connect_timeout=10
        )

    # Conexão com o PostgreSQL local
    return psycopg.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        connect_timeout=10
    )


if __name__ == "__main__":
    try:
        with conectar() as conexao:
            print("Conexao com PostgreSQL realizada com sucesso!")

    except psycopg.Error:
        print("Erro ao conectar ao PostgreSQL")
        raise