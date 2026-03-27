-- CreateTable
CREATE TABLE "clientes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "renda_mensal" REAL NOT NULL,
    "saldo" REAL NOT NULL DEFAULT 0,
    "score" INTEGER NOT NULL DEFAULT 0,
    "inadimplente" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "emprestimos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cliente_id" INTEGER NOT NULL,
    "valor_solicitado" REAL NOT NULL,
    "valor_aprovado" REAL,
    "taxa_juros" REAL NOT NULL,
    "prazo_meses" INTEGER NOT NULL,
    "saldo_devedor" REAL NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "motivo_recusa" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "emprestimos_cliente_id_fkey" FOREIGN KEY ("cliente_id") REFERENCES "clientes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "parcelas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "emprestimo_id" INTEGER NOT NULL,
    "numero_parcela" INTEGER NOT NULL,
    "valor" REAL NOT NULL,
    "data_vencimento" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "data_pagamento" DATETIME,
    CONSTRAINT "parcelas_emprestimo_id_fkey" FOREIGN KEY ("emprestimo_id") REFERENCES "emprestimos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "clientes_cpf_key" ON "clientes"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_email_key" ON "clientes"("email");
