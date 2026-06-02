INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES
  ('Administrador','admin@restaurante.com','$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh9i','ADMIN'),
  ('Gerente Silva','gerente@restaurante.com','$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh9i','GERENTE'),
  ('Joao Garcom','garcom@restaurante.com','$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh9i','GARCOM'),
  ('Chef Maria','cozinha@restaurante.com','$2a$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh9i','COZINHA');

INSERT INTO mesas (numero, capacidade) VALUES
  (1,2),(2,2),(3,4),(4,4),(5,4),(6,6),(7,6),(8,8),(9,8),(10,10);

INSERT INTO categorias (nome, descricao, ordem) VALUES
  ('Entradas','Petiscos e aperitivos',1),('Pratos','Pratos principais',2),
  ('Bebidas','Bebidas e sucos',3),('Sobremesas','Doces e sobremesas',4),('Porcoes','Porcoes para compartilhar',5);

INSERT INTO produtos (categoria_id, nome, descricao, preco, tempo_preparo_min) VALUES
  (1,'Pao de Alho','Pao artesanal com manteiga e alho',18.00,10),
  (1,'Bruschetta','Tomate, manjericao e azeite no pao italiano',22.00,12),
  (2,'Frango Grelhado','File de frango grelhado com arroz e salada',38.00,25),
  (2,'Picanha','300g de picanha grelhada com arroz, feijao e farofa',68.00,30),
  (2,'Salmao ao Molho','File de salmao com molho de maracuja e legumes',72.00,25),
  (2,'Massa Carbonara','Espaguete com bacon, ovos e parmesao',42.00,20),
  (3,'Suco Natural','Suco de laranja, limao ou maracuja',12.00,5),
  (3,'Refrigerante','Coca, Pepsi, Guarana - lata 350ml',8.00,2),
  (3,'Cerveja Artesanal','Chopp artesanal 500ml',22.00,3),
  (4,'Petit Gateau','Bolinho quente com sorvete de creme',28.00,15),
  (4,'Pudim','Pudim de leite condensado',18.00,5),
  (5,'Batata Frita','Porcao de batata frita crocante',28.00,15);

INSERT INTO ingredientes (nome, unidade, estoque_atual, estoque_minimo, estoque_alerta, preco_custo) VALUES
  ('Farinha de Trigo','KG',50.000,5.000,10.000,3.50),
  ('Frango','KG',30.000,3.000,6.000,18.00),
  ('Picanha','KG',20.000,2.000,4.000,65.00),
  ('Salmao','KG',10.000,1.000,2.500,80.00),
  ('Batata','KG',40.000,5.000,8.000,4.00),
  ('Alho','KG',5.000,0.500,1.000,12.00),
  ('Manteiga','KG',8.000,1.000,2.000,28.00),
  ('Bacon','KG',6.000,0.500,1.500,35.00),
  ('Espaguete','KG',10.000,1.000,2.000,8.00),
  ('Arroz','KG',30.000,3.000,6.000,5.00),
  ('Feijao','KG',20.000,2.000,4.000,7.00),
  ('Sorvete de Creme','LITRO',5.000,0.500,1.500,22.00),
  ('Oleo de Soja','LITRO',10.000,1.000,2.000,9.00);

INSERT INTO receitas (produto_id, ingrediente_id, quantidade_necessaria) VALUES
  (1,1,0.200),(1,6,0.020),(1,7,0.050),
  (3,2,0.300),(3,10,0.150),(3,6,0.010),
  (4,3,0.350),(4,10,0.150),(4,11,0.100),
  (5,4,0.280),
  (6,9,0.200),(6,8,0.100),
  (10,1,0.080),(10,7,0.060),(10,12,0.100),
  (12,5,0.400),(12,13,0.050);
