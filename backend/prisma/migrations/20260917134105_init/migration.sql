-- CreateEnum
CREATE TYPE "StatusFila" AS ENUM ('AGUARDANDO', 'VEZ', 'CONCLUIDO');

-- CreateEnum
CREATE TYPE "PrioridadeFila" AS ENUM ('REGULAR', 'IDOSO', 'URGENTE');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "telefone" TEXT,
    "endereco" TEXT,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "dataNascimento" TIMESTAMP(3) NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Especialidade" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "sigla" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Especialidade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FilaDeEspera" (
    "id" TEXT NOT NULL,
    "status" "StatusFila" NOT NULL,
    "prioridade" "PrioridadeFila" NOT NULL,
    "posicaoAtual" INTEGER NOT NULL,
    "previsaoDias" INTEGER NOT NULL,
    "dataEntrada" TIMESTAMP(3) NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "especialidadeId" TEXT NOT NULL,

    CONSTRAINT "FilaDeEspera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Atendimento" (
    "id" TEXT NOT NULL,
    "dataAgendada" TEXT NOT NULL,
    "horaAgendada" TEXT NOT NULL,
    "local" TEXT NOT NULL,
    "realizado" BOOLEAN NOT NULL DEFAULT false,
    "avaliacao" INTEGER,
    "comentario" TEXT,
    "filaDeEsperaId" TEXT NOT NULL,

    CONSTRAINT "Atendimento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_cpf_key" ON "Usuario"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- AddForeignKey
ALTER TABLE "FilaDeEspera" ADD CONSTRAINT "FilaDeEspera_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilaDeEspera" ADD CONSTRAINT "FilaDeEspera_especialidadeId_fkey" FOREIGN KEY ("especialidadeId") REFERENCES "Especialidade"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Atendimento" ADD CONSTRAINT "Atendimento_filaDeEsperaId_fkey" FOREIGN KEY ("filaDeEsperaId") REFERENCES "FilaDeEspera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
