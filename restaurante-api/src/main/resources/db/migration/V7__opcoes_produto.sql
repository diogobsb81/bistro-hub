-- Grupos de opções (ex: "Acompanhamento", "Ponto da carne", "Molho")
CREATE TABLE opcao_grupos (
    id          BIGSERIAL PRIMARY KEY,
    produto_id  BIGINT NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
    nome        VARCHAR(100) NOT NULL,   -- ex: "Acompanhamento"
    obrigatorio BOOLEAN NOT NULL DEFAULT FALSE,
    multiplo    BOOLEAN NOT NULL DEFAULT FALSE  -- false = escolha única, true = múltipla
);

-- Itens dentro de cada grupo (ex: "Arroz", "Batata Frita", "Farofa")
CREATE TABLE opcao_itens (
    id        BIGSERIAL PRIMARY KEY,
    grupo_id  BIGINT NOT NULL REFERENCES opcao_grupos(id) ON DELETE CASCADE,
    nome      VARCHAR(100) NOT NULL,
    preco_adicional DECIMAL(10,2) NOT NULL DEFAULT 0.00
);
