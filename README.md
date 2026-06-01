# NFP — Não Fique Pobre 

Aplicação web de finanças pessoais com backend em Node.js/Express e frontend em HTML/CSS/JavaScript puro, conectada a banco de dados MySQL na nuvem.

## Funcionalidades

- **Autenticação** — Cadastro e login com JWT e bcrypt
- **Transações** — Registro de receitas e despesas com filtros por tipo, categoria e data
- **Dashboard** — Visão geral do patrimônio, saldo, receitas e despesas do mês
- **Metas financeiras** — Criação de metas com barra de progresso
- **Carteira Cripto** — Acompanhamento de ativos de criptomoedas
- **Simulador financeiro** — Simulação de rendimentos com sliders interativos
- **Alertas inteligentes** — Notificações automáticas baseadas nas finanças do usuário
- **Perfil** — Edição de nome e senha

## Tecnologias

**Backend**
- Node.js + Express
- TypeScript
- MySQL2 (AivenCloud)
- JWT (autenticação)
- Bcrypt (criptografia de senhas)
- Arquitetura em camadas (Controllers, Use Cases, Repositories, Entities)

**Frontend**
- HTML5, CSS3, JavaScript puro
- Integração com API REST via Fetch

## Estrutura do Projeto

```
NFP-01/
├── src/
│   ├── application/        # Use cases e portas
│   ├── domain/             # Entidades e regras de negócio
│   └── infrastructure/     # Controllers, rotas, banco de dados
├── frontend/
│   ├── css/                # Estilos globais
│   ├── js/                 # Cliente da API e helpers
│   └── pages/              # Telas HTML
├── dist/                   # Código compilado
└── .env.example            # Variáveis de ambiente
```

## Como rodar localmente

### Pré-requisitos
- Node.js 18+
- Conta no [AivenCloud](https://aiven.io) com banco MySQL (ou MySQL local)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/isaacalves-DEV/NFP-financas-pessoais

# Entre na pasta
cd NFP-financas-pessoais

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais do banco

# Compile o TypeScript
npm run build

# Inicie o servidor
npm start
```

Acesse: `http://localhost:3001/pages/login.html`

## Variáveis de Ambiente

```env
PORT=3001
DB_HOST=seu-host-mysql
DB_PORT=3306
DB_USER=seu-usuario
DB_PASSWORD=sua-senha
DB_NAME=seu-banco
JWT_SECRET=sua-chave-secreta
JWT_EXPIRES_IN=7d
```

## 📡 Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/auth/register | Cadastro de usuário |
| POST | /api/auth/login | Login |
| GET | /api/transactions | Listar transações |
| POST | /api/transactions | Criar transação |
| GET | /api/transactions/balance | Saldo do usuário |
| GET | /api/goals | Listar metas |
| POST | /api/goals | Criar meta |
| GET | /api/crypto | Listar criptomoedas |
| POST | /api/simulator | Simular rendimento |
| GET | /api/alerts | Listar alertas |
| GET | /api/users/profile | Perfil do usuário |

## 👥 Equipe

Projeto desenvolvido em grupo como trabalho acadêmico.

- [isaacalves-DEV](https://github.com/isaacalves-DEV)
- [Felipe202](https://github.com/Felipe202)
- [Saimonks](https://github.com/Saimonks)

## Licença

Este projeto é de uso acadêmico.
