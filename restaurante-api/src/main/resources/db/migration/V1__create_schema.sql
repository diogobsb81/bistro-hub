CREATE TABLE usuarios (
    id BIGSERIAL PRIMARY KEY, nome VARCHAR(120) NOT NULL, email VARCHAR(200) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL, perfil VARCHAR(20) NOT NULL CHECK (perfil IN ('ADMIN','GERENTE','GARCOM','COZINHA','CAIXA')),
    ativo BOOLEAN NOT NULL DEFAULT TRUE, criado_em TIMESTAMP NOT NULL DEFAULT NOW(), atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE mesas (
    id BIGSERIAL PRIMARY KEY, numero INTEGER NOT NULL UNIQUE, capacidade INTEGER NOT NULL DEFAULT 4,
    status VARCHAR(20) NOT NULL DEFAULT 'LIVRE' CHECK (status IN ('LIVRE','OCUPADA','RESERVADA','FECHANDO')),
    ativo BOOLEAN NOT NULL DEFAULT TRUE, criado_em TIMESTAMP NOT NULL DEFAULT NOW(), atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE categorias (
    id BIGSERIAL PRIMARY KEY, nome VARCHAR(80) NOT NULL, descricao VARCHAR(300),
    ordem INTEGER NOT NULL DEFAULT 0, ativo BOOLEAN NOT NULL DEFAULT TRUE, criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE produtos (
    id BIGSERIAL PRIMARY KEY, categoria_id BIGINT NOT NULL REFERENCES categorias(id),
    nome VARCHAR(150) NOT NULL, descricao VARCHAR(500), preco NUMERIC(10,2) NOT NULL,
    imagem_url VARCHAR(500), tempo_preparo_min INTEGER NOT NULL DEFAULT 10,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE, ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(), atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE comandas (
    id BIGSERIAL PRIMARY KEY, mesa_id BIGINT NOT NULL REFERENCES mesas(id),
    garcom_id BIGINT NOT NULL REFERENCES usuarios(id),
    status VARCHAR(20) NOT NULL DEFAULT 'ABERTA' CHECK (status IN ('ABERTA','FECHANDO','FECHADA','CANCELADA')),
    observacao VARCHAR(500), total NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    abertura_em TIMESTAMP NOT NULL DEFAULT NOW(), fechamento_em TIMESTAMP, atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE itens_comanda (
    id BIGSERIAL PRIMARY KEY, comanda_id BIGINT NOT NULL REFERENCES comandas(id),
    produto_id BIGINT NOT NULL REFERENCES produtos(id), quantidade INTEGER NOT NULL DEFAULT 1,
    preco_unitario NUMERIC(10,2) NOT NULL, observacao VARCHAR(300),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE','EM_PREPARO','PRONTO','ENTREGUE','CANCELADO')),
    enviado_cozinha_em TIMESTAMP, pronto_em TIMESTAMP, entregue_em TIMESTAMP, cancelado_em TIMESTAMP,
    criado_em TIMESTAMP NOT NULL DEFAULT NOW(), atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE ingredientes (
    id BIGSERIAL PRIMARY KEY, nome VARCHAR(150) NOT NULL,
    unidade VARCHAR(20) NOT NULL CHECK (unidade IN ('KG','LITRO','UNIDADE','GRAMA','ML')),
    estoque_atual NUMERIC(12,3) NOT NULL DEFAULT 0, estoque_minimo NUMERIC(12,3) NOT NULL DEFAULT 0,
    estoque_alerta NUMERIC(12,3) NOT NULL DEFAULT 0, preco_custo NUMERIC(10,2),
    ativo BOOLEAN NOT NULL DEFAULT TRUE, criado_em TIMESTAMP NOT NULL DEFAULT NOW(), atualizado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE receitas (
    id BIGSERIAL PRIMARY KEY, produto_id BIGINT NOT NULL REFERENCES produtos(id),
    ingrediente_id BIGINT NOT NULL REFERENCES ingredientes(id),
    quantidade_necessaria NUMERIC(12,3) NOT NULL, UNIQUE (produto_id, ingrediente_id)
);
CREATE TABLE movimentacoes_estoque (
    id BIGSERIAL PRIMARY KEY, ingrediente_id BIGINT NOT NULL REFERENCES ingredientes(id),
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ENTRADA','SAIDA','AJUSTE')),
    quantidade NUMERIC(12,3) NOT NULL, motivo VARCHAR(300), referencia_id BIGINT,
    referencia_tipo VARCHAR(50), criado_por BIGINT REFERENCES usuarios(id), criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE alertas_estoque (
    id BIGSERIAL PRIMARY KEY, ingrediente_id BIGINT NOT NULL REFERENCES ingredientes(id),
    nivel_atual NUMERIC(12,3) NOT NULL, nivel_minimo NUMERIC(12,3) NOT NULL,
    resolvido BOOLEAN NOT NULL DEFAULT FALSE, criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
    resolvido_em TIMESTAMP, resolvido_por BIGINT REFERENCES usuarios(id)
);
CREATE TABLE pagamentos (
    id BIGSERIAL PRIMARY KEY, comanda_id BIGINT NOT NULL REFERENCES comandas(id),
    metodo VARCHAR(30) NOT NULL CHECK (metodo IN ('DINHEIRO','CARTAO_CREDITO','CARTAO_DEBITO','PIX')),
    valor NUMERIC(10,2) NOT NULL, troco NUMERIC(10,2) NOT NULL DEFAULT 0.00, criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_comandas_mesa ON comandas(mesa_id);
CREATE INDEX idx_comandas_status ON comandas(status);
CREATE INDEX idx_itens_comanda ON itens_comanda(comanda_id);
CREATE INDEX idx_itens_status ON itens_comanda(status);
CREATE INDEX idx_receitas_produto ON receitas(produto_id);
CREATE INDEX idx_alertas_ingrediente ON alertas_estoque(ingrediente_id);
CREATE INDEX idx_alertas_resolvido ON alertas_estoque(resolvido);
