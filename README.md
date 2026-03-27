# AgioTech — Empréstimo Instantâneo via App

API REST para sistema de empréstimo instantâneo de um banco digital, desenvolvida com Node.js, Express, TypeScript e PostgreSQL (Prisma ORM).

## Funcionalidades

- **RF01** — Solicitar empréstimo (com validação de 30% da renda)
- **RF02** — Verificação de score de crédito e inadimplência
- **RF03** — Aprovação, liberação de valor e geração de parcelas
- **RF04** — Débito automático (pagamento de parcela)
- **RF05** — Amortização de dívida com recálculo de parcelas

## Pré-requisitos

- Node.js 18+
- npm ou yarn

> **Nota**: O banco de dados é SQLite, então não precisa de um servidor PostgreSQL rodando. O arquivo `agiotech.db` será criado automaticamente.

## Setup

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

O `.env` já está pré-configurado para SQLite. Se quiser customizar a porta ou JWT_SECRET, edite o arquivo.

### 3. Criar o banco e rodar as migrations

```bash
npx prisma migrate dev --name init
```

### 4. Gerar o Prisma Client

```bash
npx prisma generate
```

### 5. Popular o banco com dados de teste

```bash
npm run seed
```

Clientes de teste criados:

| Nome           | Email             | Score | Renda    | Inadimplente | Senha  |
|----------------|-------------------|-------|----------|--------------|--------|
| João Silva     | joao@email.com    | 750   | R$ 8.000 | Não          | 123456 |
| Maria Oliveira | maria@email.com   | 350   | R$ 4.000 | Não          | 123456 |
| Carlos Santos  | carlos@email.com  | 680   | R$ 6.000 | Sim          | 123456 |

### 6. Iniciar o servidor

```bash
npm run dev
```

O servidor roda em `http://localhost:3000`.

## Endpoints

### Autenticação

```
POST /api/auth/login
Body: { "email": "joao@email.com", "senha": "123456" }
```

Retorna um token JWT (expira em 1h). Use o token no header `Authorization: Bearer <token>` nas demais rotas.

### Empréstimos (requer autenticação)

```
POST /api/emprestimos/solicitar
Body: { "clienteId": 1, "valorSolicitado": 2000, "prazoMeses": 12 }

POST /api/emprestimos/:id/pagar-parcela

POST /api/emprestimos/:id/amortizar
Body: { "valorAmortizacao": 500 }
```

## Estrutura do Projeto

```
src/
├── controllers/       # Controladores das rotas
├── services/          # Lógica de negócio
├── middlewares/        # Auth JWT, timeout, tratamento de erros
├── routes/            # Definição de rotas Express
├── validators/        # Schemas de validação Zod
├── utils/             # Utilitários (cálculos de amortização)
└── server.ts          # Ponto de entrada da aplicação
prisma/
├── schema.prisma      # Modelo de dados
└── seed.ts            # Dados de teste
```

## Tecnologias

- **Runtime**: Node.js + TypeScript
- **Framework**: Express
- **ORM**: Prisma
- **Banco**: SQLite (arquivo local)
- **Autenticação**: JWT (jsonwebtoken)
- **Criptografia**: bcrypt
- **Validação**: Zod
