import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';
import { GERES_PE } from '../src/utils/regulacaoPE';

const prisma = new PrismaClient();
const TAMANHO_CHUNK = 2000;

async function main() {
  console.log('Iniciando o seed demográfico estadual (12.000 pacientes nas 12 GERES de PE)...');

  console.log('Limpando atendimentos, filas de espera, especialidades e usuários antigos...');
  await prisma.atendimento.deleteMany();
  await prisma.filaDeEspera.deleteMany();
  await prisma.especialidade.deleteMany();
  await prisma.usuario.deleteMany();

  // 1. Seed das 9 Especialidades (vagasMensais = Base de Lagoa do Itaenga - 20k hab)
  const especialidades = [
    { nome: 'Oftalmologia', sigla: 'OFT', vagasMensais: 30 },
    { nome: 'Dermatologia', sigla: 'DER', vagasMensais: 10 },
    { nome: 'Urologia', sigla: 'URO', vagasMensais: 5 },
    { nome: 'Neurologia', sigla: 'NEU', vagasMensais: 5 },
    { nome: 'Ortopedia', sigla: 'ORT', vagasMensais: 80 },
    { nome: 'Cardiologia', sigla: 'CAR', vagasMensais: 8 },
    { nome: 'Ginecologia', sigla: 'GIN', vagasMensais: 10 },
    { nome: 'Pediatria', sigla: 'PED', vagasMensais: 10 },
    { nome: 'Psiquiatria', sigla: 'PSI', vagasMensais: 10 },
  ];

  console.log('Criando as 9 especialidades...');
  await prisma.especialidade.createMany({
    data: especialidades,
  });

  // 2. Seed de Usuários Fixos (Controle - Lagoa do Itaenga / II GERES)
  console.log('Criando usuários fixos de controle...');
  const usuariosFixos = [
    {
      nome: 'João (Comum)',
      cpf: '11111111111',
      email: 'joao@teste.com',
      municipio: 'Lagoa do Itaenga',
      dataNascimento: new Date('1996-01-01T00:00:00Z'),
    },
    {
      nome: 'Maria (Idosa)',
      cpf: '22222222222',
      email: 'maria@teste.com',
      municipio: 'Lagoa do Itaenga',
      dataNascimento: new Date('1961-01-01T00:00:00Z'),
    },
    {
      nome: 'Carlos (Comum)',
      cpf: '33333333333',
      email: 'carlos@teste.com',
      municipio: 'Lagoa do Itaenga',
      dataNascimento: new Date('1981-01-01T00:00:00Z'),
    },
  ];

  await prisma.usuario.createMany({
    data: usuariosFixos,
    skipDuplicates: true,
  });

  // 3. Gerando 12.000 Usuários Dinâmicos (1.000 por GERES, ponderados pela população municipal)
  console.log('Gerando 12.000 usuários dinâmicos distribuídos demograficamente...');
  const usuariosDinamicos = [];
  let contadorGlobal = 1;

  for (const regiao of Object.values(GERES_PE)) {
    const poolMunicipios = regiao.municipios.flatMap((m) =>
      Array(Math.max(1, Math.round(m.populacao / 10000))).fill(m.nome)
    );

    for (let i = 0; i < 1000; i++) {
      const cpfUnico = (40000000000 + contadorGlobal).toString();
      const emailUnico = `paciente.${contadorGlobal}@filasus.pe.gov.br`;
      const municipioSorteado = faker.helpers.arrayElement(poolMunicipios);

      usuariosDinamicos.push({
        nome: faker.person.fullName(),
        cpf: cpfUnico,
        email: emailUnico,
        municipio: municipioSorteado,
        dataNascimento: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
      });

      contadorGlobal++;
    }
  }

  console.log(`Inserindo ${usuariosDinamicos.length} usuários em lotes de ${TAMANHO_CHUNK}...`);
  for (let i = 0; i < usuariosDinamicos.length; i += TAMANHO_CHUNK) {
    const chunk = usuariosDinamicos.slice(i, i + TAMANHO_CHUNK);
    await prisma.usuario.createMany({
      data: chunk,
      skipDuplicates: true,
    });
  }

  // 4. Distribuindo os usuários na FilaDeEspera proporcionalmente às vagasBase
  console.log('Distribuindo os 12.003 pacientes nas 9 especialidades...');
  const todosUsuarios = await prisma.usuario.findMany({
    select: { id: true, dataNascimento: true },
  });
  const todasEspecialidades = await prisma.especialidade.findMany();

  const poolPonderado = todasEspecialidades.flatMap((esp) =>
    Array(esp.vagasMensais).fill(esp)
  );

  const registrosFila = [];

  for (const user of todosUsuarios) {
    const especialidade = faker.helpers.arrayElement(poolPonderado);
    const isUrgente = Math.random() < 0.12;

    const diff = Date.now() - new Date(user.dataNascimento).getTime();
    const idade = Math.abs(new Date(diff).getUTCFullYear() - 1970);

    const prioridade = isUrgente ? 'URGENTE' : idade >= 60 ? 'IDOSO' : 'REGULAR';
    const dataEntrada = faker.date.recent({ days: 60 });

    registrosFila.push({
      status: 'AGUARDANDO' as const,
      prioridade: prioridade as 'URGENTE' | 'IDOSO' | 'REGULAR',
      posicaoAtual: 0,
      previsaoDias: 30,
      dataEntrada,
      usuarioId: user.id,
      especialidadeId: especialidade.id,
    });
  }

  for (let i = 0; i < registrosFila.length; i += TAMANHO_CHUNK) {
    const chunk = registrosFila.slice(i, i + TAMANHO_CHUNK);
    await prisma.filaDeEspera.createMany({
      data: chunk,
    });
  }

  console.log(`Seed demográfico concluído! ${todosUsuarios.length} pacientes distribuídos.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
