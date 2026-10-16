import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando o seed...');

  // 0. Limpeza de registros antigos (respeitando a ordem das chaves estrangeiras)
  console.log('Limpando atendimentos, filas de espera e especialidades antigas...');
  await prisma.atendimento.deleteMany();
  await prisma.filaDeEspera.deleteMany();
  await prisma.especialidade.deleteMany();

  // 1. Seed de Especialidades (9 especialidades - sem Odontologia)
  const especialidades = [
    { nome: 'Pediatria', sigla: 'PED' },
    { nome: 'Dermatologia', sigla: 'DER' },
    { nome: 'Cardiologia', sigla: 'CAR' },
    { nome: 'Urologia', sigla: 'URO' },
    { nome: 'Ortopedia', sigla: 'ORT' },
    { nome: 'Ginecologia', sigla: 'GIN' },
    { nome: 'Oftalmologia', sigla: 'OFT' },
    { nome: 'Neurologia', sigla: 'NEU' },
    { nome: 'Psiquiatria', sigla: 'PSI' },
  ];

  console.log('Criando as 9 especialidades...');
  await prisma.especialidade.createMany({
    data: especialidades,
  });

  // 2. Seed de Usuários Fixos (Controle)
  console.log('Criando/Atualizando usuários de teste...');

  const usuariosFixos = [
    {
      nome: 'João (Comum)',
      cpf: '11111111111',
      email: 'joao@teste.com',
      dataNascimento: new Date('1996-01-01T00:00:00Z'), // ~30 anos
    },
    {
      nome: 'Maria (Idosa)',
      cpf: '22222222222',
      email: 'maria@teste.com',
      dataNascimento: new Date('1961-01-01T00:00:00Z'), // ~65 anos
    },
    {
      nome: 'Carlos (Comum)',
      cpf: '33333333333',
      email: 'carlos@teste.com',
      dataNascimento: new Date('1981-01-01T00:00:00Z'), // ~45 anos
    }
  ];

  for (const user of usuariosFixos) {
    await prisma.usuario.upsert({
      where: { cpf: user.cpf },
      update: {},
      create: user,
    });
  }

  // 3. Seed Dinâmico para Testes de Fila
  const countUsuarios = await prisma.usuario.count();

  if (countUsuarios <= 3) {
    console.log('Gerando 300 usuários dinâmicos (idades variando entre 18 e 80) com Faker...');

    const usuariosDinamicos = [];

    for (let i = 0; i < 300; i++) {
      usuariosDinamicos.push({
        nome: faker.person.fullName(),
        cpf: faker.string.numeric(11),
        email: faker.internet.email(),
        dataNascimento: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
      });
    }

    await prisma.usuario.createMany({
      data: usuariosDinamicos,
      skipDuplicates: true,
    });

    console.log('Usuários dinâmicos criados com sucesso!');
  } else {
    console.log(`Existem ${countUsuarios} usuários no banco. Mantendo usuários existentes.`);
  }

  // 4. Inserindo usuários na Fila de Espera (redistribuídos nas 9 especialidades)
  console.log('Distribuindo os usuários nas 9 filas de espera...');
  const todosUsuarios = await prisma.usuario.findMany();
  const todasEspecialidades = await prisma.especialidade.findMany();

  const registrosFila = [];

  for (const user of todosUsuarios) {
    const especialidade = faker.helpers.arrayElement(todasEspecialidades);
    const isUrgente = Math.random() < 0.15;

    const diff = Date.now() - new Date(user.dataNascimento).getTime();
    const idade = Math.abs(new Date(diff).getUTCFullYear() - 1970);

    const prioridade = isUrgente ? 'URGENTE' : (idade >= 60 ? 'IDOSO' : 'REGULAR');
    const dataEntrada = faker.date.recent({ days: 60 });

    registrosFila.push({
      status: 'AGUARDANDO',
      prioridade: prioridade as 'URGENTE' | 'IDOSO' | 'REGULAR',
      posicaoAtual: 0,
      previsaoDias: faker.number.int({ min: 10, max: 90 }),
      dataEntrada: dataEntrada,
      usuarioId: user.id,
      especialidadeId: especialidade.id,
    });
  }

  await prisma.filaDeEspera.createMany({
    data: registrosFila,
  });

  console.log(`Todos os ${todosUsuarios.length} usuários foram redistribuídos nas 9 especialidades com sucesso!`);
  console.log('Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
