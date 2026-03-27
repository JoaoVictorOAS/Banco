import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Limpar dados existentes
  await prisma.parcela.deleteMany();
  await prisma.emprestimo.deleteMany();
  await prisma.cliente.deleteMany();

  const senhaPadrao = await bcrypt.hash('123456', 10);

  // Cliente 1: Bom score, renda alta, não inadimplente — elegível para empréstimo
  const cliente1 = await prisma.cliente.create({
    data: {
      nome: 'João Silva',
      cpf: '111.222.333-44',
      email: 'joao@email.com',
      senha: senhaPadrao,
      rendaMensal: 8000,
      saldo: 15000,
      score: 750,
      inadimplente: false,
    },
  });

  // Cliente 2: Score baixo, renda média — NÃO elegível (score < 500)
  const cliente2 = await prisma.cliente.create({
    data: {
      nome: 'Maria Oliveira',
      cpf: '555.666.777-88',
      email: 'maria@email.com',
      senha: senhaPadrao,
      rendaMensal: 4000,
      saldo: 10000,
      score: 350,
      inadimplente: false,
    },
  });

  // Cliente 3: Bom score, mas inadimplente — NÃO elegível
  const cliente3 = await prisma.cliente.create({
    data: {
      nome: 'Carlos Santos',
      cpf: '999.888.777-66',
      email: 'carlos@email.com',
      senha: senhaPadrao,
      rendaMensal: 6000,
      saldo: 12000,
      score: 680,
      inadimplente: true,
    },
  });

  console.log('Seed concluído com sucesso!');
  console.log('Clientes criados:');
  console.log(`  - ${cliente1.nome} (ID: ${cliente1.id}) — Renda: R$ ${cliente1.rendaMensal.toFixed(2)}, Saldo: R$ ${cliente1.saldo.toFixed(2)}, Score: ${cliente1.score}`);
  console.log(`  - ${cliente2.nome} (ID: ${cliente2.id}) — Renda: R$ ${cliente2.rendaMensal.toFixed(2)}, Saldo: R$ ${cliente2.saldo.toFixed(2)}, Score: ${cliente2.score}`);
  console.log(`  - ${cliente3.nome} (ID: ${cliente3.id}) — Renda: R$ ${cliente3.rendaMensal.toFixed(2)}, Saldo: R$ ${cliente3.saldo.toFixed(2)}, Score: ${cliente3.score}`);
  console.log('\nSenha padrão para todos: 123456');
}

main()
  .catch((e) => {
    console.error('Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
