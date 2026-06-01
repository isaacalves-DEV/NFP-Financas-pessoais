# NFP API — Controle Financeiro Pessoal

API REST em **Clean Architecture** para o sistema NFP, com domínio isolado, invariantes, JWT e RBAC.

---

## Arquitetura

```
src/
├── domain/                        ← Núcleo (zero dependências externas)
│   ├── entities/                  ← User, Transaction, Goal, Alert, CryptoAsset
│   ├── value-objects/             ← Money, Email, Enums
│   ├── errors/                    ← DomainError, InvalidValueError, BusinessRuleViolationError
│   ├── services/                  ← AlertGeneratorService, FinancialSimulatorService
│   └── ports/                     ← Interfaces de repositórios
│
├── application/                   ← Casos de uso (orquestração)
│   ├── ports/                     ← IHashService, ITokenService, IIdGenerator
│   └── use-cases/
│       ├── auth/                  ← Register, Login, RefreshToken
│       ├── transactions/          ← Create, List, Delete, GetBalance
│       ├── goals/                 ← Create, List, AddSavings, Delete
│       ├── alerts/                ← List, MarkRead, Generate
│       ├── crypto/                ← Add, List, UpdatePrice, Remove
│       ├── simulator/             ← RunSimulation
│       └── users/                 ← Update, GetProfile, ListAll
│
└── infrastructure/                ← Detalhes técnicos
    ├── auth/                      ← BcryptHashService, JwtTokenService
    ├── database/mysql/
    │   ├── connection.ts          ← Pool mysql2
    │   ├── migrate.ts             ← Cria tabelas
    │   └── repositories/         ← Implementações MySQL de todos os repositórios
    ├── http/
    │   ├── controllers/           ← AuthController, TransactionController, ...
    │   ├── middlewares/           ← authMiddleware, requireRole, errorHandler
    │   └── routes/                ← buildRouter (todas as rotas)
    ├── container.ts               ← Injeção de dependências manual
    └── app.ts                     ← Express factory
```

---

## Setup

```bash
cp .env.example .env
# Edite .env com suas credenciais MySQL

npm install
npm run migrate       # Cria tabelas no banco
npm run dev           # Inicia com hot-reload
```

---

## Variáveis de Ambiente

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=nfp_db
JWT_SECRET=chave_super_secreta_32_chars_min
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=outra_chave_refresh_32_chars
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_ROUNDS=12
```

---

## Endpoints

### Auth
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/cadastro` | Criar conta |
| POST | `/api/auth/login` | Login → tokens |
| POST | `/api/auth/refresh` | Renovar access token |

### Transações (RF01, RF02, RF03)
| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/transacoes` | ✅ | Listar (filtros: type, category, startDate, endDate, page, limit) |
| POST | `/api/transacoes` | ✅ | Criar transação |
| DELETE | `/api/transacoes/:id` | ✅ | Remover |
| GET | `/api/usuario/saldo` | ✅ | Saldo consolidado + por categoria |

### Metas (RF06)
| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/metas` | ✅ | Listar metas |
| POST | `/api/metas` | ✅ | Criar meta |
| PATCH | `/api/metas/:id/poupar` | ✅ | Adicionar valor à meta |
| DELETE | `/api/metas/:id` | ✅ | Remover meta |

### Alertas (RF04)
| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/alertas` | ✅ | Listar alertas (`?unread=true`) |
| PATCH | `/api/alertas/:id/lido` | ✅ | Marcar como lido |
| POST | `/api/alertas/gerar` | ✅ | Gerar alertas automáticos |

### Cripto
| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| GET | `/api/cripto` | ✅ | Carteira cripto + P&L total |
| POST | `/api/cripto` | ✅ | Adicionar ativo |
| PATCH | `/api/cripto/:id/preco` | ✅ | Atualizar preço atual |
| DELETE | `/api/cripto/:id` | ✅ | Remover ativo |

### Simulador (RF05)
| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | `/api/simulador` | ✅ | Simular cenário financeiro |

### Usuário
| Método | Rota | Auth | RBAC | Descrição |
|--------|------|------|------|-----------|
| GET | `/api/usuario/perfil` | ✅ | user | Ver perfil |
| PATCH | `/api/usuario` | ✅ | user | Editar nome/senha |
| GET | `/api/admin/usuarios` | ✅ | **admin** | Listar todos usuários |

---

## Exemplos de Request

### Criar transação
```json
POST /api/transacoes
Authorization: Bearer <token>

{
  "type": "expense",
  "category": "food",
  "amount": 45.90,
  "description": "Almoço restaurante"
}
```

### Criar meta
```json
POST /api/metas
{
  "title": "Reserva de emergência",
  "targetAmount": 5000,
  "deadline": "2026-12-31"
}
```

### Simulador
```json
POST /api/simulador
{
  "monthsAhead": 12,
  "monthlyExpenseReductionPercent": 15,
  "extraMonthlySaving": 200
}
```

---

## Regras de Negócio implementadas

| Código | Regra |
|--------|-------|
| RN01 | Saldo atualizado automaticamente após cada transação |
| RN02 | Valores negativos ou zero bloqueados no VO `Money` |
| RN03 | Alertas gerados com base no padrão de gastos do mês |
| RN04 | Metas com valor e prazo obrigatórios; prazo deve ser futuro |

---

## Segurança (RNF03)

- **JWT** access token (7d) + refresh token (30d)
- **Bcrypt** com rounds configuráveis (padrão 12)
- **RBAC**: rotas admin bloqueadas para `role=user`
- **Helmet** + **CORS** + **Rate Limiting** (100 req/15min)
- Isolamento multi-usuário: todas as operações validam `belongsTo(userId)`
 
