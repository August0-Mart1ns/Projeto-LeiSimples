# LeiSimples

Plataforma web que organiza problemas jurídicos e conecta cidadãos a advogados. O sistema oferece triagem inicial, acompanhamento de casos, solicitações de atendimento e troca de documentos.

> A triagem por IA é informativa e preliminar. Ela não substitui a análise ou a orientação de um advogado.

## Funcionalidades

- Cadastro e acesso para cidadãos, advogados e administradores.
- Triagem por área do direito e conversa guiada.
- Criação e acompanhamento de casos.
- Consulta a perfis de advogados e solicitação de atendimento.
- Mensagens e notificações sobre os atendimentos.
- Solicitação, envio e revisão de documentos.
- Painel administrativo para usuários, casos, artigos e verificação de advogados.

## Tecnologias

- **Frontend:** React, Vite, Tailwind CSS, React Router e Axios.
- **API:** Node.js, Express, PostgreSQL e Zod.
- **Serviço de IA:** Python, Flask e scikit-learn.
- **Ambiente local:** Docker Compose.

## Estrutura do projeto

```text
backend/       API, migrations, seeds e testes
frontend/      Aplicação web
ia-service/    Serviço de classificação e orientação inicial
scripts/       Scripts auxiliares
docker-compose.yml
```

## Requisitos

- Node.js 18 ou superior
- npm
- Docker Desktop e Docker Compose
- Python 3.11 ou superior, para executar o serviço de IA fora do Docker

## Como executar localmente

### 1. Configurar os arquivos de ambiente

No PowerShell, a partir da raiz do projeto:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
Copy-Item ia-service/.env.example ia-service/.env
```

Confira se o `DATABASE_URL` em `backend/.env` aponta para o banco local:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/leisimples
```

O endereço padrão da API para o frontend é:

```env
VITE_API_URL=http://localhost:3001/api
```

### 2. Iniciar o banco de dados e o serviço de IA

```powershell
docker compose up -d --build postgres ai-service
```

### 3. Instalar as dependências e preparar o banco

```powershell
npm install --prefix backend
npm --prefix backend run db:migrate
npm --prefix backend run db:seed
```

O seed insere contas e dados de teste. Execute-o somente em um banco local ou de desenvolvimento.

### 4. Iniciar a API

```powershell
docker compose up -d --build api
```

### 5. Iniciar o frontend

Em outro terminal:

```powershell
npm install --prefix frontend
npm --prefix frontend run dev
```

A aplicação web estará disponível em `http://localhost:5173`.

## Endereços locais

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **API:** [http://localhost:3001/api](http://localhost:3001/api)
- **Saúde da API:** [http://localhost:3001/api/health](http://localhost:3001/api/health)
- **Serviço de IA:** [http://localhost:5001/health](http://localhost:5001/health)

## Contas de teste locais

Após executar `db:seed`, as contas locais de desenvolvimento usam a senha `123456`:

| Perfil | E-mail |
| --- | --- |
| Administrador | [admin@leisimples.com](mailto:admin@leisimples.com) |
| Cidadão | [cidadao@leisimples.com](mailto:cidadao@leisimples.com) |
| Advogado | [advogado@leisimples.com](mailto:advogado@leisimples.com) |

> Essas credenciais são apenas para desenvolvimento local.

## Rotas principais da API

- `/api/auth` — cadastro, login, perfil e redefinição de senha.
- `/api/casos` — criação e acompanhamento de casos.
- `/api/ia` — análise inicial e consulta de análises.
- `/api/advogados` — consulta de perfis e solicitações.
- `/api/solicitacoes` — atendimentos, mensagens e andamento.
- `/api/documentos` — consulta e revisão de documentos.
- `/api/notificacoes` — consulta de notificações.
- `/api/avaliacoes` — avaliações de atendimentos.
- `/api/artigos` — consulta e administração de artigos.
- `/api/admin` — usuários, verificação de advogados, métricas e moderação.

## Comandos úteis

**Executar os testes da API:**

```powershell
npm --prefix backend test
```

**Verificar o código da API:**

```powershell
npm --prefix backend run lint
```

**Verificar o código do frontend:**

```powershell
npm --prefix frontend run lint
```

**Gerar a versão de produção do frontend:**

```powershell
npm --prefix frontend run build
```

**Parar os serviços:**

```powershell
docker compose down
```

**Apagar também os dados locais do banco:**

```powershell
docker compose down -v
```

> Atenção: o comando `docker compose down -v` apaga os dados locais do PostgreSQL.
