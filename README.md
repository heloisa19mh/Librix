## Librix

API REST para gerenciamento de bibliotecas, desenvolvida com Python, FastAPI e PostgreSQL.

## Sobre o projeto

O Librix é um sistema de gerenciamento de bibliotecas que permite cadastrar livros e leitores, registrar empréstimos e devoluções, consultar livros disponíveis e identificar empréstimos atrasados.

O projeto foi desenvolvido para aplicar conceitos de desenvolvimento back-end, APIs REST, bancos de dados relacionais e regras de negócio.

## Funcionalidades

### Livros
- Cadastrar livros
- Listar livros
- Buscar livros por ID
- Atualizar informações
- Excluir livros
- Consultar livros disponíveis

### Leitores
- Cadastrar leitores
- Listar leitores
- Buscar leitores por ID
- Atualizar informações
- Excluir leitores

### Empréstimos
- Registrar empréstimos
- Listar empréstimos
- Buscar empréstimos por ID
- Registrar devoluções
- Consultar empréstimos atrasados

##  Tecnologias utilizadas

- Python
- FastAPI
- PostgreSQL
- Psycopg 3
- Pydantic
- Uvicorn
- python-dotenv
- Swagger UI
- Visual Studio Code
- pgAdmin 4

## Regras de funcionalidade:

- Um livro não pode possuir dois empréstimos em aberto simultaneamente.
- Um empréstimo deve possuir uma data prevista posterior à data de empréstimo.
- A data de devolução não pode ser anterior à data do empréstimo.
- Um empréstimo já devolvido não pode ser devolvido novamente.
- Livros devolvidos ficam disponíveis para novos empréstimos.
- Empréstimos em aberto com prazo vencido são identificados automaticamente.


## Como executar o projeto

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd Librix
```

### 2. Criar o ambiente virtual

```bash
python -m venv .venv
```

Ativar no Windows (PowerShell):

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Instalar as dependências

```bash
python -m pip install -r requirements.txt
```

### 4. Configurar o PostgreSQL

Crie um banco de dados chamado `booktrack_db` no PostgreSQL.

No pgAdmin 4, selecione esse banco, abra o Query Tool e execute o conteúdo do arquivo `schema.sql`.

Isso criará as tabelas:

- livro
- leitor
- emprestimo

Também serão criadas as restrições e o índice necessários para controlar os empréstimos.

**Atenção:** execute o script apenas em um banco novo, sem essas tabelas.

### 5. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, utilizando `.env.example` como referência:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=booktrack_db
DB_USER=postgres
DB_PASSWORD=sua_senha_do_postgresql
```

### 6. Iniciar a API

```bash
python -m uvicorn main:app --reload
```

### 7. Acessar a documentação

A documentação interativa permite testar as rotas de livros, leitores e empréstimos.


## Documentação da API

Após iniciar a aplicação, acesse:

http://127.0.0.1:8000/docs

A documentação interativa é gerada automaticamente pelo FastAPI utilizando o Swagger UI.


## Estrutura do projeto

```text
Librix/
├── routers/
│   ├── __init__.py
│   ├── livros.py
│   ├── leitores.py
│   └── emprestimos.py
├── .env.example
├── .gitignore
├── database.py
├── main.py
├── README.md
├── requirements.txt
└── schema.sql
```

O projeto utiliza uma arquitetura modular, com as rotas organizadas por funcionalidade.

- `main.py`: inicialização da API e registro das rotas.
- `database.py`: conexão com o PostgreSQL.
- `routers/livros.py`: gerenciamento dos livros.
- `routers/leitores.py`: gerenciamento dos leitores.
- `routers/emprestimos.py`: empréstimos e devoluções.
- `schema.sql`: estrutura do banco de dados.
- `requirements.txt`: dependências Python.
- `.env.example`: modelo das variáveis de ambiente.


## Status do projeto

Em desenvolvimento.
```
