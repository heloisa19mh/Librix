CREATE TABLE livro (
    id_livro INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    autor VARCHAR(120) NOT NULL,
    isbn VARCHAR(13),
    ano_publicacao INTEGER CHECK (ano_publicacao > 0),
    categoria VARCHAR(60),
    imagem TEXT
);


CREATE TABLE leitor (
    id_leitor INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    data_cadastro DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE emprestimo (
    id_emprestimo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_livro INTEGER NOT NULL,
    id_leitor INTEGER NOT NULL,
    data_emprestimo DATE NOT NULL,
    data_prevista DATE NOT NULL,
    data_devolucao DATE,

    CONSTRAINT fk_emprestimo_livro
        FOREIGN KEY (id_livro)
        REFERENCES livro(id_livro),

    CONSTRAINT fk_emprestimo_leitor
        FOREIGN KEY (id_leitor)
        REFERENCES leitor(id_leitor),

    CONSTRAINT chk_data_prevista
        CHECK (data_prevista > data_emprestimo),

    CONSTRAINT chk_data_devolucao
        CHECK (
            data_devolucao IS NULL
            OR data_devolucao >= data_emprestimo
        )
);

CREATE UNIQUE INDEX idx_emprestimo_livro_aberto
ON emprestimo (id_livro)
WHERE data_devolucao IS NULL;

CREATE TABLE IF NOT EXISTS auth_sessao (
    token_hash VARCHAR(64) PRIMARY KEY,
    csrf TEXT NOT NULL,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_sessao_expira
ON auth_sessao (expira);

CREATE TABLE IF NOT EXISTS auth_tentativa (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auth_tentativa_criada_em
ON auth_tentativa (criada_em);
