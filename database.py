import os

import psycopg
from dotenv import load_dotenv
load_dotenv()

def conectar():
    return psycopg.connect(
        host=os.getenv("DB_HOST"),
        port=os.getenv("DB_PORT"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD")
    )

if __name__ == "__main__":
    try:
        with conectar() as conexao:
            print("Conexao com PostgreSQL realizada com sucesso!")

    except psycopg.Error:
        print("Erro ao conectar ao PostgreSQL")
        raise