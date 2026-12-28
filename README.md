# Oficina Mecânica — Projeto 18

API REST em **Express** + **MongoDB (Mongoose)** para clientes, veículos, ordens de serviço e peças, com autenticação JWT. O frontend React oferece login, dashboard e CRUD de ordens de serviço.

Não há cálculo de margem/lucro, baixa automática de peças, orçamento formal, emissão de nota fiscal nem histórico de status nesta versão.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Express, Helmet, CORS, Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js                 # app Express, rotas e conexão MongoDB
  src/
    controllers/
    middleware/auth.js
    models/
    routes/
    utils/
  tests/
    api.test.js             # testes estruturais
    integration.test.js     # testes de integração
frontend/
  src/
    config.js
    pages/
    services/
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/oficina_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name oficina-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`. A rota `/ordens` lista, cria, edita e remove ordens de serviço usando `/api/ordens`.

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>` e retornam `401` com `{ "error": "..." }` quando o token falta ou é inválido.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password` com ao menos 6 caracteres; `role` opcional: `admin`, `gerente`, `funcionario`, `cliente`). Retorna `201` com token e usuário sem senha. |
| `POST` | `/api/auth/login` | Autentica com `email` e `password`. Retorna `200` com token JWT (validade de 1h) e usuário. |

### Clientes (`Cliente`)

Campos: `name` e `phone` obrigatórios; `email`, `document`, `address`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/clientes` | Lista clientes; aceita filtros `name`, `phone`, `email`, `document`. |
| `GET` | `/api/clientes/{id}` | Busca cliente por ID. |
| `POST` | `/api/clientes` | Cria cliente. |
| `PUT` | `/api/clientes/{id}` | Atualiza cliente. |
| `DELETE` | `/api/clientes/{id}` | Remove cliente. |

### Veículos (`Veiculo`)

Campos: `client`, `plate`, `brand` e `model` obrigatórios; `year` (número), `color`. `client` é texto livre, não vínculo por ID.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/veiculos` | Lista veículos; aceita filtros `client`, `plate`, `brand`, `model`. |
| `GET` | `/api/veiculos/{id}` | Busca veículo por ID. |
| `POST` | `/api/veiculos` | Cria veículo. |
| `PUT` | `/api/veiculos/{id}` | Atualiza veículo. |
| `DELETE` | `/api/veiculos/{id}` | Remove veículo. |

### Ordens de serviço (`Ordem`)

Campos: `vehicle`, `client` e `description` obrigatórios; `status` (`aberta`, `em andamento`, `concluida`, `cancelada`; padrão `aberta`), `total` (não negativo), `openedAt` (data). `vehicle` e `client` são texto livre.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/ordens` | Lista ordens; aceita filtros `vehicle`, `client`, `description`, `status`. |
| `GET` | `/api/ordens/{id}` | Busca ordem por ID. |
| `POST` | `/api/ordens` | Cria ordem. |
| `PUT` | `/api/ordens/{id}` | Atualiza ordem. |
| `DELETE` | `/api/ordens/{id}` | Remove ordem. |

### Peças (`Peca`)

Campos: `name` e `code` obrigatórios; `quantity` e `unitPrice` (não negativos), `supplier`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/pecas` | Lista peças; aceita filtros `name`, `code`, `supplier`. |
| `GET` | `/api/pecas/{id}` | Busca peça por ID. |
| `POST` | `/api/pecas` | Cria peça. |
| `PUT` | `/api/pecas/{id}` | Atualiza peça. |
| `DELETE` | `/api/pecas/{id}` | Remove peça. |

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam os 18 testes estruturais (modelos, controllers, rotas Express e exportação do servidor).
- Com `MONGO_URI`, executam também os 5 testes de integração contra MongoDB (health/autenticação e CRUD de clientes, veículos, ordens e peças).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/oficina_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/oficina_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- Não há cálculo de margem/lucro, orçamento, baixa automática de peças ao concluir ordem, nota fiscal nem histórico de transições de status.
- `client` em veículos/ordens e `vehicle` em ordens são textos livres; não há vínculo por ID e exclusões não atualizam registros relacionados.
- O frontend cobre login, dashboard e CRUD de ordens de serviço; clientes, veículos e peças são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O `role` é armazenado no token, mas não há autorização por perfil nas rotas (qualquer usuário autenticado pode gerenciar os cadastros).
- Placa, documento e código de peça não são validados além de obrigatoriedade/formato texto e não são únicos.
