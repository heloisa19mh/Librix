<div align="center">
  <img src="frontend/marca.svg" width="100" alt="Logo Librix">

  # Librix

  **Sistema de Gestão de Bibliotecas**

  Seu acervo, conectado em um só lugar.

  ![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
  ![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
  ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
  ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
  ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
</div>

---

## Demonstração online

**[Experimente o Librix](https://heloisa19mh.github.io/Librix/)**

Explore o sistema sem precisar instalar nenhuma dependência.

---

## Sobre o projeto

O Librix é um sistema full-stack desenvolvido para modernizar
o gerenciamento de bibliotecas, centralizando o controle de
acervos, leitores, empréstimos e devoluções em uma interface
intuitiva, responsiva e interativa.

O projeto integra desenvolvimento front-end, APIs REST,
bancos de dados relacionais, autenticação, segurança,
modelagem de dados e princípios de UI/UX.

## Funcionalidades

### Painel administrativo

- Indicadores de livros cadastrados.
- Livros disponíveis e emprestados.
- Leitores cadastrados.
- Empréstimos ativos.
- Devoluções realizadas.
- Empréstimos atrasados.

### Gerenciamento de livros

- Cadastro, consulta, edição e exclusão.
- ISBN, autoria, categoria e ano de publicação.
- Exibição de capas.
- Controle automático de disponibilidade.

### Catálogo

- Pesquisa por título, autor ou ISBN.
- Filtros por categoria e disponibilidade.
- Ordenação e paginação.
- Visualização de detalhes dos livros.

### Gerenciamento de leitores

- Cadastro, consulta, edição e exclusão.
- Gerenciamento das informações dos leitores.
- Integração com o sistema de empréstimos.

### Empréstimos e devoluções

- Registro e acompanhamento de empréstimos.
- Controle de prazos.
- Identificação de atrasos.
- Registro de devoluções.
- Atualização automática da disponibilidade do acervo.

### Autenticação

- Acesso administrativo protegido.
- Senhas protegidas por hash.
- Sessões persistidas no PostgreSQL.
- Cookies HttpOnly.
- Proteção CSRF.
- Limitação de tentativas de login.

### Modo demonstração

Ambiente interativo para explorar as funcionalidades do
Librix utilizando dados fictícios, sem modificar os registros
do banco administrativo.

---

##  Interface e experiência do usuário

O Librix possui identidade visual própria inspirada na
estética de cafeterias, combinando uma interface acolhedora
com elementos modernos de design.

| Cor | Identidade |
|---|---|
| `#FBE38E` | Amarelo manteiga |
| `#3A2218` | Cacau escuro |
| `#255BFF` | Azul elétrico |

### Diferenciais de UI/UX

- Temas claro e escuro.
- Menu lateral retrátil.
- Layout responsivo.
- Microinterações e animações.
- Feedback visual de ações.
- Indicadores animados.
- Transições entre telas.
- Formulários e modais interativos.

---

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | HTML5, CSS3 e JavaScript |
| Back-end | Python e FastAPI |
| Banco de dados | PostgreSQL |
| Conexão com banco | Psycopg 3 |
| Validação de dados | Pydantic |
| Autenticação | pwdlib e Argon2 |
| Servidor ASGI | Uvicorn |
| Configurações | python-dotenv |
| Documentação | Swagger UI |
| Versionamento | Git e GitHub |
| Desenvolvimento | VS Code e pgAdmin 4 |

### Arquitetura da demonstração online

A demonstração publicada no GitHub Pages funciona exclusivamente
no navegador, utilizando JavaScript e SessionStorage para simular
as operações do sistema, sem depender do back-end ou do PostgreSQL.

## Arquitetura full-stack

```mermaid
flowchart TD
    A[Interface do usuário] --> B[API REST - FastAPI]
    B --> C[Autenticação]
    B --> D[Livros]
    B --> E[Leitores]
    B --> F[Empréstimos]
    C --> G[(PostgreSQL)]
    D --> G
    E --> G
    F --> G
```

## Banco de dados

```mermaid
erDiagram
    LIVRO ||--o{ EMPRESTIMO : possui
    LEITOR ||--o{ EMPRESTIMO : realiza

    LIVRO {
        int id_livro PK
        varchar titulo
        varchar autor
        varchar isbn
        int ano_publicacao
        varchar categoria
        text imagem
    }

    LEITOR {
        int id_leitor PK
        varchar nome
        varchar email
        varchar telefone
        date data_cadastro
    }

    EMPRESTIMO {
        int id_emprestimo PK
        int id_livro FK
        int id_leitor FK
        date data_emprestimo
        date data_prevista
        date data_devolucao
    }
```

O banco também possui as tabelas `auth_sessao` e
`auth_tentativa`, destinadas ao controle de sessões
e tentativas de autenticação.

## Regras de negócio

- Um livro não pode possuir dois empréstimos em aberto
  simultaneamente.
- A devolução prevista deve ser posterior à data do empréstimo.
- A devolução não pode ocorrer antes do empréstimo.
- Um empréstimo devolvido não pode ser devolvido novamente.
- Livros devolvidos ficam disponíveis para novos empréstimos.
- Empréstimos em atraso são identificados automaticamente.

---

## Como executar localmente

### 1. Clonar o repositório

```bash
git clone https://github.com/heloisa19mh/Librix.git
cd Librix
```

### 2. Criar o ambiente virtual

```bash
python -m venv .venv
```

No Windows, utilizando PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Instalar as dependências

```bash
python -m pip install -r requirements.txt
```

### 4. Configurar o banco de dados

Crie um banco PostgreSQL chamado `booktrack_db`.

Execute o arquivo `schema.sql` utilizando o Query Tool
do pgAdmin em um banco novo.

### 5. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, utilizando
`.env.example` como referência.

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=booktrack_db
DB_USER=postgres
DB_PASSWORD=sua_senha
ADMIN_USER=admin
ADMIN_PASSWORD_HASH='seu_hash'
APP_ENV=development
PUBLIC_URL=http://127.0.0.1:8000
```

Para gerar o hash da senha administrativa:

```bash
python -c "from getpass import getpass; from pwdlib import PasswordHash; print(PasswordHash.recommended().hash(getpass('Senha: ')))"
```

Copie o hash gerado para `ADMIN_PASSWORD_HASH`.

Nunca compartilhe ou envie o arquivo `.env` ao GitHub.

### 6. Iniciar a aplicação

```bash
python -m uvicorn main:app --reload
```

### 7. Acessar o sistema

| Recurso | Endereço local |
|---|---|
| Librix | http://127.0.0.1:8000 |
| Swagger UI | http://127.0.0.1:8000/docs |

---

## Estrutura do projeto

```text
Librix/
├── docs/
│   ├── index.html
│   ├── frontend/
│   └── .nojekyll
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── acesso.js
│   ├── acesso.css
│   ├── demo.js
│   ├── menu.css
│   ├── livro.css
│   ├── transicoes.js
│   ├── transicoes.css
│   └── marca.svg
├── routers/
│   ├── livros.py
│   ├── leitores.py
│   └── emprestimos.py
├── auth.py
├── database.py
├── main.py
├── seo.py
├── schema.sql
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

## Validação funcional

- Autenticação e encerramento de sessão.
- Operações CRUD de livros e leitores.
- Registro e devolução de empréstimos.
- Controle de disponibilidade.
- Pesquisa, filtros e paginação.
- Modo demonstração.
- Responsividade.
- Temas e navegação.

## Status do projeto

Versão funcional validada em ambiente local, com evolução contínua.

Demonstração interativa disponível publicamente no GitHub Pages, com dados fictícios e armazenamento temporário no navegador.

A versão full-stack utiliza FastAPI e PostgreSQL e pode ser executada localmente.

## Desenvolvimento

Desenvolvido por Maria Heloísa como projeto de portfólio
na área de desenvolvimento de sistemas.

[GitHub — heloisa19mh](https://github.com/heloisa19mh)

---

<div align="center">

**Librix — seu acervo, conectado em um só lugar.**

</div>
