# 🍽️ Sistema de Controle de Restaurante

Sistema completo para gerenciamento de restaurantes — mesas, comandas, KDS (cozinha), cardápio com acompanhamentos, estoque, pagamentos e relatórios. Suporte a PT-BR, EN e FR.

---

## C4 Model

### Nível 1 — Contexto do Sistema

```
┌─────────────────────────────────────────────────────────────────┐
│                    Sistema de Restaurante                        │
│                                                                  │
│  ┌──────────┐   abre/fecha    ┌─────────────────────────────┐   │
│  │  Garçom  │──────────────▶ │                             │   │
│  └──────────┘   comanda       │   Restaurante System        │   │
│                               │                             │   │
│  ┌──────────┐   drag-drop     │  Web App (Angular 19)       │   │
│  │ Cozinha  │──────────────▶ │  API REST (Spring Boot)     │   │
│  └──────────┘   status KDS    │  WebSocket (STOMP)          │   │
│                               │  PostgreSQL                 │   │
│  ┌──────────┐   relatórios    │                             │   │
│  │  Admin/  │──────────────▶ │                             │   │
│  │ Gerente  │   produtos      └─────────────────────────────┘   │
│  └──────────┘   usuários                                         │
└─────────────────────────────────────────────────────────────────┘
```

**Usuários:**
| Perfil | Acesso |
|--------|--------|
| ADMIN | Tudo — produtos, usuários, relatórios, mesas |
| GERENTE | Igual ao ADMIN |
| GARCOM | Mesas, comandas, cardápio |
| COZINHA | KDS (visualizar e mover pedidos) |

---

### Nível 2 — Containers

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Docker Compose Network                        │
│                                                                        │
│  ┌─────────────────┐   HTTP/WS    ┌──────────────────────────────┐   │
│  │                 │  :80 (nginx) │                              │   │
│  │  Browser /      │─────────────▶│  Frontend Container          │   │
│  │  Mobile         │              │  Angular 19 + nginx          │   │
│  │                 │              │  Porta 80                    │   │
│  └─────────────────┘              └──────────┬───────────────────┘   │
│                                              │ proxy /api/*           │
│                                              ▼                        │
│                                   ┌──────────────────────────────┐   │
│                                   │  Backend Container            │   │
│                                   │  Spring Boot 3.4 / Java 21   │   │
│                                   │  Porta 8080                  │   │
│                                   │                              │   │
│                                   │  • REST API (/api/**)        │   │
│                                   │  • WebSocket (/ws)           │   │
│                                   │  • JWT Auth                  │   │
│                                   │  • Flyway Migrations         │   │
│                                   └──────────┬───────────────────┘   │
│                                              │ JDBC                   │
│                                              ▼                        │
│                                   ┌──────────────────────────────┐   │
│                                   │  PostgreSQL 16                │   │
│                                   │  Porta 5432                  │   │
│                                   │  Volume: postgres_data        │   │
│                                   └──────────────────────────────┘   │
│                                                                        │
│                                   ┌──────────────────────────────┐   │
│                                   │  pgAdmin 4                   │   │
│                                   │  Porta 5050                  │   │
│                                   └──────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

---

### Nível 3 — Componentes (Backend)

```
restaurante-api/src/main/java/com/restaurante/
│
├── adapter/rest/                  ← Controllers (entrada HTTP)
│   ├── AuthController             POST /auth/login
│   ├── MesaController             GET|PUT /mesas/**
│   ├── ComandaController          GET|POST|DELETE /comandas/**
│   ├── CardapioController         GET|POST|PUT|DELETE /cardapio|admin/produtos/**
│   ├── CozinhaController          GET|PATCH /cozinha/**
│   ├── PagamentoController        POST /comandas/{id}/pagamento
│   ├── EstoqueController          GET|POST /estoque/**
│   ├── UsuarioController          GET|POST|PUT /usuarios/**
│   └── RelatorioController        GET /admin/relatorios
│
├── application/
│   ├── service/                   ← Regras de negócio
│   │   ├── AuthService            Login + geração JWT
│   │   ├── ComandaService         Abrir/fechar/itens/pagamento
│   │   ├── CardapioService        Produtos + categorias + opções
│   │   ├── CozinhaService         Status KDS + WebSocket push
│   │   ├── MesaService            Status mesa + edição
│   │   ├── PagamentoService       Registrar pagamento + liberar mesa
│   │   ├── EstoqueService         Ingredientes + alertas
│   │   ├── UsuarioService         CRUD usuários
│   │   └── RelatorioService       KPIs + ranking produtos
│   └── dto/                       ← Request/Response DTOs
│
├── domain/
│   ├── entity/                    ← JPA Entities
│   │   ├── Mesa                   numero, capacidade, status, ativo
│   │   ├── Comanda                mesa, garcom, itens, total, status
│   │   ├── ItemComanda            produto, quantidade, status, observacao
│   │   ├── Produto                nome, preco, imagemUrl, estoque, opcaoGrupos
│   │   ├── OpcaoGrupo             nome, obrigatorio, multiplo → itens
│   │   ├── OpcaoItem              nome, precoAdicional
│   │   ├── Categoria              nome, ordem
│   │   ├── Usuario                email, senhaHash, perfil, ativo
│   │   ├── Pagamento              comanda, metodo, valor, troco
│   │   ├── Ingrediente            nome, unidade, estoqueAtual, alertas
│   │   └── Receita                produto ↔ ingrediente + quantidade
│   ├── enums/                     StatusMesa | StatusComanda | StatusItem | PerfilUsuario
│   └── repository/                Spring Data JPA interfaces
│
├── config/
│   ├── SecurityConfig             JWT filter + CORS + rotas públicas
│   ├── AuthenticationConfig       BCrypt + UserDetailsService
│   └── WebSocketConfig            STOMP broker + /ws endpoint
│
└── infrastructure/
    ├── security/JwtTokenProvider  Gerar + validar tokens
    └── scheduler/                 Verificação periódica de estoque
```

---

### Nível 3 — Componentes (Frontend)

```
restaurante-app/src/app/
│
├── core/
│   ├── services/
│   │   ├── AuthService            Login, token, perfil (signals)
│   │   ├── WebSocketService       STOMP connect/subscribe (ReplaySubject)
│   │   ├── AlertaService          Escuta /topic/alertas-estoque
│   │   └── I18nService            PT|EN|FR + BRL|EUR (signal reativo)
│   ├── models/models.ts           Interfaces TypeScript
│   └── interceptors/              JWT header injection
│
├── features/
│   ├── login/                     Quick-login dev + form
│   ├── mesas/                     Grid responsivo + edit dialog (Admin)
│   ├── comanda/                   Cards de produto com foto + acompanhamentos
│   │                              Dialog de opções (radio/checkbox)
│   │                              Cancelar item PENDENTE
│   │                              Fatura + pagamento
│   ├── cozinha/                   KDS drag-and-drop (CDK) 3 colunas
│   │                              WebSocket push + som notificação
│   ├── admin/                     CRUD produtos + upload foto
│   │                              Gestão de grupos de opções/acompanhamentos
│   ├── usuarios/                  CRUD usuários + toggle ativo
│   ├── historico/                 Accordion paginado de comandas
│   └── relatorios/                KPIs + ranking + faturamento por dia
│
└── app.routes.ts                  Guards por autenticação
```

---

### Fluxo principal — Pedido de mesa

```
Garçom                Frontend              Backend              Cozinha
  │                      │                     │                    │
  │── seleciona mesa ───▶│                     │                    │
  │                      │── GET /comandas/mesa/{id} ──────────────▶│
  │                      │◀─ ComandaResponse ──│                    │
  │── clica produto ────▶│                     │                    │
  │   (com opções)       │── dialog opções ───▶│                    │
  │◀─ escolhe acomp. ───│                     │                    │
  │── confirma ─────────▶│                     │                    │
  │                      │── POST /comandas/{id}/itens ────────────▶│
  │                      │◀─ ComandaResponse ──│                    │
  │                      │                     │── WS /topic/cozinha ──▶│
  │                      │                     │                    │── 🔔 som
  │                      │                     │                    │── card PENDENTE
  │                      │                     │                    │
  │                      │                     │◀── drag → EM_PREPARO ──│
  │                      │                     │── PATCH /cozinha/itens/{id}/status
  │                      │◀─ WS /topic/mesa/{id} ─────────────────│
  │◀─ badge "Em Preparo"─│                     │                    │
  │                      │                     │◀── drag → PRONTO ──│
  │── fecha comanda ────▶│── PUT /comandas/{id}/fechar ───────────▶│
  │◀─ fatura ───────────│◀─ status FECHANDO ──│                    │
  │── registra pagto ───▶│── POST /comandas/{id}/pagamento ────────▶│
  │                      │◀─ mesa LIVRE ───────│                    │
```

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Angular 19, Angular Material, CDK Drag-Drop |
| Backend | Java 21, Spring Boot 3.4, Spring Security |
| Auth | JWT (JJWT 0.12), BCrypt |
| Realtime | WebSocket STOMP (SockJS) |
| ORM | Spring Data JPA, Hibernate |
| DB | PostgreSQL 16 |
| Migrations | Flyway |
| Docs | Springdoc OpenAPI (Swagger UI em `/swagger-ui.html`) |
| Infra | Docker, Docker Compose, nginx |
| i18n | PT-BR, EN, FR — BRL / EUR |

---

## Rodando localmente

```bash
# 1. Copiar variáveis de ambiente
cp .env.example .env   # editar se necessário

# 2. Subir tudo
docker-compose up --build

# 3. Acessar
# App:     http://localhost  (ou http://<nome>.local na rede)
# Swagger: http://localhost:8080/api/swagger-ui.html
# pgAdmin: http://localhost:5050
```

### Credenciais padrão

| Perfil | Email | Senha |
|--------|-------|-------|
| Admin | `admin@restaurante.com` | `123456` |
| Gerente | `gerente@restaurante.com` | `123456` |
| Garçom | `garcom@restaurante.com` | `123456` |
| Cozinha | `cozinha@restaurante.com` | `123456` |

---

## Estrutura de pastas

```
restaurante-projeto/
├── docker-compose.yml
├── .env
├── restaurante-api/          ← Spring Boot (Java 21)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/
└── restaurante-app/          ← Angular 19
    ├── Dockerfile
    ├── nginx.conf
    └── src/
```

---

## Funcionalidades v1.0

- ✅ Autenticação JWT com perfis (ADMIN, GERENTE, GARCOM, COZINHA)
- ✅ Gestão de mesas (status, capacidade, ativar/desativar)
- ✅ Comandas com nome do cliente
- ✅ Cardápio com foto, categorias e controle de estoque
- ✅ Acompanhamentos/opções por produto (radio ou múltipla escolha)
- ✅ KDS drag-and-drop (Pendente → Em Preparo → Pronto)
- ✅ Notificação sonora na cozinha
- ✅ Pagamento (Dinheiro/Cartão/PIX) com cálculo de trocoeu
- ✅ Cancelar item PENDENTE da comanda
- ✅ Histórico de comandas paginado
- ✅ Relatórios com KPIs e ranking de produtos
- ✅ Gestão de usuários
- ✅ i18n PT-BR / EN / FR com moeda BRL / EUR
- ✅ Layout responsivo (mobile-first)
- ✅ WebSocket em tempo real entre dispositivos

---

## Reset operacional (limpar dados de teste)

Limpa comandas, itens, pagamentos e alertas de estoque, e libera todas as mesas. Preserva produtos, categorias, usuários, ingredientes e configurações.

```bash
./scripts/reset_operacional.sh
```

Ou diretamente sem confirmação interativa:

```bash
docker-compose exec postgres psql -U restaurante -d restaurante < scripts/reset_operacional.sql
```

O que é removido:
- Todas as comandas e itens
- Todos os pagamentos
- Alertas de estoque
- Status das mesas → `LIVRE`

O que é preservado:
- Produtos, categorias, opções/acompanhamentos
- Usuários e perfis
- Mesas (estrutura, capacidade, ativo)
- Ingredientes e receitas
