import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';
import { GERES_PE, ordenarECalcularFila } from '../src/utils/regulacaoPE';

const prisma = new PrismaClient();
const CHUNK_USUARIOS = 4000;
const CHUNK_FILAS = 5000;

async function main() {
  console.log(
    'Iniciando seed estadual de alta escala (~40.000 pacientes / 100.000 registros de fila nas 12 GERES de PE)...'
  );

  console.log('Limpando registros antigos...');
  await prisma.atendimento.deleteMany();
  await prisma.filaDeEspera.deleteMany();
  await prisma.especialidade.deleteMany();
  await prisma.usuario.deleteMany();

  // 1. Seed das 9 Especialidades (vagasMensais = Base Lagoa do Itaenga - 20k hab)
  const especialidadesBase = [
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

  await prisma.especialidade.createMany({ data: especialidadesBase });
  const todasEspecialidades = await prisma.especialidade.findMany();
  const espPorSigla = new Map(todasEspecialidades.map((e) => [e.sigla, e]));

  // 2. Usuários Fixos de Controle (II GERES - Limoeiro / Lagoa do Itaenga / Carpina)
  const usuariosFixos = [
    {
      nome: 'João Mendes da Silva',
      cpf: '11111111111',
      email: 'joao.silva@filasus.pe.gov.br',
      municipio: 'Limoeiro',
      dataNascimento: new Date('1992-05-14T00:00:00Z'),
    },
    {
      nome: 'Maria das Graças Oliveira',
      cpf: '22222222222',
      email: 'maria.oliveira@filasus.pe.gov.br',
      municipio: 'Lagoa do Itaenga',
      dataNascimento: new Date('1958-08-22T00:00:00Z'),
    },
    {
      nome: 'Carlos Eduardo Santos',
      cpf: '33333333333',
      email: 'carlos.santos@filasus.pe.gov.br',
      municipio: 'Carpina',
      dataNascimento: new Date('1984-11-03T00:00:00Z'),
    },
  ];

  await prisma.usuario.createMany({ data: usuariosFixos, skipDuplicates: true });

  // 3. Gerar 40.000 Usuários Dinâmicos (distribuídos nas 12 GERES conforme população)
  console.log('Gerando 40.000 pacientes sintéticos nas 12 GERES...');
  const primeirosNomes = Array.from({ length: 180 }, () => faker.person.firstName());
  const sobrenomes = Array.from({ length: 180 }, () => faker.person.lastName());

  const regioes = Object.values(GERES_PE);
  const usuariosPorGeres = 3333; // 12 * 3333 = 39.996 (+ 4 extras na II GERES = 40.000)

  const usuariosDinamicos: Array<{
    nome: string;
    cpf: string;
    email: string;
    municipio: string;
    dataNascimento: Date;
  }> = [];

  let seq = 1;
  const anoAtual = new Date().getFullYear();

  for (const regiao of regioes) {
    const qtdRegiao = regiao.geres === 'II GERES' ? usuariosPorGeres + 4 : usuariosPorGeres;
    const poolMunicipios = regiao.municipios.flatMap((m) =>
      Array(Math.max(1, Math.round(m.populacao / 8000))).fill(m.nome)
    );

    for (let i = 0; i < qtdRegiao; i++) {
      const pNome = primeirosNomes[(seq * 7 + i) % primeirosNomes.length];
      const sNome1 = sobrenomes[(seq * 13 + i) % sobrenomes.length];
      const sNome2 = sobrenomes[(seq * 19 + i * 3) % sobrenomes.length];
      const municipioSorteado = poolMunicipios[(seq * 11 + i) % poolMunicipios.length];

      // ~30% idosos (60-85 anos), ~70% adultos (18-59 anos)
      const idade = seq % 10 < 3 ? 60 + (seq % 26) : 18 + (seq % 42);
      const mes = (seq % 12) + 1;
      const dia = (seq % 28) + 1;
      const dataNascimento = new Date(
        Date.UTC(anoAtual - idade, mes - 1, dia, 0, 0, 0)
      );

      usuariosDinamicos.push({
        nome: `${pNome} ${sNome1} ${sNome2}`,
        cpf: (40000000000 + seq).toString(),
        email: `cidadao.${seq}@filasus.pe.gov.br`,
        municipio: municipioSorteado,
        dataNascimento,
      });
      seq++;
    }
  }

  console.log(`Inserindo ${usuariosDinamicos.length} pacientes em lotes de ${CHUNK_USUARIOS}...`);
  for (let i = 0; i < usuariosDinamicos.length; i += CHUNK_USUARIOS) {
    const chunk = usuariosDinamicos.slice(i, i + CHUNK_USUARIOS);
    await prisma.usuario.createMany({ data: chunk, skipDuplicates: true });
  }

  // Buscar IDs de todos os usuários inseridos
  console.log('Carregando usuários cadastrados para montagem das 100.000 solicitações...');
  const todosUsuarios = await prisma.usuario.findMany({
    select: { id: true, cpf: true, nome: true, municipio: true, dataNascimento: true },
  });

  const joao = todosUsuarios.find((u) => u.cpf === '11111111111')!;
  const maria = todosUsuarios.find((u) => u.cpf === '22222222222')!;
  const carlos = todosUsuarios.find((u) => u.cpf === '33333333333')!;

  const usuariosDinamicosDb = todosUsuarios.filter(
    (u) => !['11111111111', '22222222222', '33333333333'].includes(u.cpf)
  );

  // 4. Criar exatamente 100.000 registros de FilaDeEspera (2 a 3 especialidades por paciente)
  const filasParaInserir: Array<{
    status: 'AGUARDANDO' | 'VEZ' | 'CONCLUIDO' | 'CANCELADO';
    prioridade: 'REGULAR' | 'IDOSO' | 'URGENTE';
    posicaoAtual: number;
    previsaoDias: number;
    dataEntrada: Date;
    usuarioId: string;
    especialidadeId: string;
    motivoCancelamento?: string | null;
    dataCancelamento?: Date | null;
  }> = [];

  const agoraMs = Date.now();
  const umAnoMs = 365 * 24 * 60 * 60 * 1000;
  const siglasTodas = todasEspecialidades.map((e) => e.sigla);
  const municipiosII = new Set(GERES_PE.II.municipios.map((m) => m.nome));

  // Guardar em memória os registros da II GERES em OFT, DER e NEU para calibrar o usuário demo com exatidão real
  const memoriaGeresII: Record<string, any[]> = {
    OFT: [],
    DER: [],
    NEU: [],
  };

  let idxGlobal = 0;
  for (let uIdx = 0; uIdx < usuariosDinamicosDb.length; uIdx++) {
    const u = usuariosDinamicosDb[uIdx];
    const idade = anoAtual - u.dataNascimento.getUTCFullYear();
    const isIdoso = idade >= 60;

    // Metade recebe 2 especialidades, metade recebe 3 -> média 2.5 * 40.000 = 100.000 registros!
    const qtdEsp = uIdx % 2 === 0 ? 2 : 3;

    // Seleciona qtdEsp especialidades distintas de forma balanceada
    const offset = (uIdx * 5) % siglasTodas.length;
    for (let k = 0; k < qtdEsp; k++) {
      const sigla = siglasTodas[(offset + k * 2) % siglasTodas.length];
      const esp = espPorSigla.get(sigla)!;

      // Distribuição realista de prioridades: ~16% Urgente, ~30% Idoso, ~54% Regular
      let prioridade: 'REGULAR' | 'IDOSO' | 'URGENTE' = 'REGULAR';
      const modPrio = (idxGlobal * 7 + k) % 100;
      if (modPrio < 16) {
        prioridade = 'URGENTE';
      } else if (isIdoso || modPrio < 46) {
        prioridade = 'IDOSO';
      } else {
        prioridade = 'REGULAR';
      }

      // Data de entrada distribuída ao longo dos últimos 365 dias
      const fracaoTempo = ((idxGlobal * 2654435761) % 100000) / 100000;
      const dataEntrada = new Date(agoraMs - Math.floor(fracaoTempo * umAnoMs));

      const registro = {
        status: 'AGUARDANDO' as const,
        prioridade,
        posicaoAtual: 0,
        previsaoDias: 30,
        dataEntrada,
        usuarioId: u.id,
        especialidadeId: esp.id,
      };

      filasParaInserir.push(registro);

      if (municipiosII.has(u.municipio) && memoriaGeresII[sigla]) {
        memoriaGeresII[sigla].push({
          id: `sim-${idxGlobal}`,
          ...registro,
          usuario: u,
        });
      }

      idxGlobal++;
    }
  }

  // 5. Calibrar as 4 situações REAIS do Usuário Demonstração (João Mendes da Silva — Limoeiro, II GERES)
  // 5a) OFT -> Lote 1 ("Aguardando próxima regulação"): entrada bem antiga (primeiro regular de Limoeiro)
  const dataJoaoOft = new Date(agoraMs - umAnoMs - 10 * 24 * 60 * 60 * 1000);

  // 5b) DER -> Lote 2 ("~2 meses") em Limoeiro usando o algoritmo real
  const derOrdenada = ordenarECalcularFila(memoriaGeresII.DER, espPorSigla.get('DER')!.vagasMensais);
  const alvoDerLote2 = derOrdenada.find(
    (item) =>
      item.usuario.municipio === 'Limoeiro' &&
      item.prioridade === 'REGULAR' &&
      item.loteAtendimento === 2
  );
  const dataJoaoDer = alvoDerLote2
    ? new Date(new Date(alvoDerLote2.dataEntrada).getTime() - 1000)
    : new Date(agoraMs - Math.floor(umAnoMs * 0.65));

  // 5c) NEU -> Lote 6 ("~6 meses") em Limoeiro usando o algoritmo real
  const neuOrdenada = ordenarECalcularFila(memoriaGeresII.NEU, espPorSigla.get('NEU')!.vagasMensais);
  const alvoNeuLote6 = neuOrdenada.find(
    (item) =>
      item.usuario.municipio === 'Limoeiro' &&
      item.prioridade === 'REGULAR' &&
      item.loteAtendimento === 6
  );
  const dataJoaoNeu = alvoNeuLote6
    ? new Date(new Date(alvoNeuLote6.dataEntrada).getTime() - 1000)
    : new Date(agoraMs - Math.floor(umAnoMs * 0.1));

  console.log('Inserindo 100.000 solicitações dinâmicas em lotes de 5.000...');
  for (let i = 0; i < filasParaInserir.length; i += CHUNK_FILAS) {
    const chunk = filasParaInserir.slice(i, i + CHUNK_FILAS);
    await prisma.filaDeEspera.createMany({ data: chunk });
  }

  // 6. Inserir as 4 solicitações do Usuário Demo (João — Limoeiro / II GERES)
  console.log('Criando casos demonstrativos da II GERES (Limoeiro, Lagoa do Itaenga e Carpina)...');

  // 6.1 ORT: Consulta JÁ MARCADA (status: VEZ + Atendimento)
  const filaJoaoOrt = await prisma.filaDeEspera.create({
    data: {
      status: 'VEZ',
      prioridade: 'REGULAR',
      posicaoAtual: 1,
      previsaoDias: 0,
      dataEntrada: new Date(agoraMs - 90 * 24 * 60 * 60 * 1000),
      usuarioId: joao.id,
      especialidadeId: espPorSigla.get('ORT')!.id,
    },
  });

  await prisma.atendimento.create({
    data: {
      dataAgendada: '28/11/2026',
      horaAgendada: '09:30',
      local: 'Policlínica / Hospital Regional de Limoeiro (II GERES) - Sede Limoeiro | Dr(a). Ricardo Albuquerque',
      realizado: false,
      filaDeEsperaId: filaJoaoOrt.id,
    },
  });

  // 6.2 OFT (Lote 1), DER (Lote 2), NEU (Lote 6)
  await prisma.filaDeEspera.createMany({
    data: [
      {
        status: 'AGUARDANDO',
        prioridade: 'REGULAR',
        posicaoAtual: 0,
        previsaoDias: 30,
        dataEntrada: dataJoaoOft,
        usuarioId: joao.id,
        especialidadeId: espPorSigla.get('OFT')!.id,
      },
      {
        status: 'AGUARDANDO',
        prioridade: 'REGULAR',
        posicaoAtual: 0,
        previsaoDias: 60,
        dataEntrada: dataJoaoDer,
        usuarioId: joao.id,
        especialidadeId: espPorSigla.get('DER')!.id,
      },
      {
        status: 'AGUARDANDO',
        prioridade: 'REGULAR',
        posicaoAtual: 0,
        previsaoDias: 180,
        dataEntrada: dataJoaoNeu,
        usuarioId: joao.id,
        especialidadeId: espPorSigla.get('NEU')!.id,
      },
      // Maria (Idosa — Lagoa do Itaenga / II GERES): 2 especialidades em fila
      {
        status: 'AGUARDANDO',
        prioridade: 'IDOSO',
        posicaoAtual: 0,
        previsaoDias: 30,
        dataEntrada: new Date(agoraMs - umAnoMs - 5 * 24 * 60 * 60 * 1000),
        usuarioId: maria.id,
        especialidadeId: espPorSigla.get('CAR')!.id,
      },
      {
        status: 'AGUARDANDO',
        prioridade: 'URGENTE',
        posicaoAtual: 0,
        previsaoDias: 7,
        dataEntrada: new Date(agoraMs - 20 * 24 * 60 * 60 * 1000),
        usuarioId: maria.id,
        especialidadeId: espPorSigla.get('OFT')!.id,
      },
      // Carlos (Carpina / II GERES): 2 especialidades + 1 cancelamento de exemplo
      {
        status: 'AGUARDANDO',
        prioridade: 'REGULAR',
        posicaoAtual: 0,
        previsaoDias: 60,
        dataEntrada: new Date(agoraMs - 150 * 24 * 60 * 60 * 1000),
        usuarioId: carlos.id,
        especialidadeId: espPorSigla.get('URO')!.id,
      },
      {
        status: 'CANCELADO',
        prioridade: 'REGULAR',
        posicaoAtual: 14,
        previsaoDias: 30,
        dataEntrada: new Date(agoraMs - 60 * 24 * 60 * 60 * 1000),
        motivoCancelamento: 'Realizou atendimento pela rede conveniada.',
        dataCancelamento: new Date(agoraMs - 2 * 24 * 60 * 60 * 1000),
        usuarioId: carlos.id,
        especialidadeId: espPorSigla.get('DER')!.id,
      },
    ],
  });

  // 6.3 Um registro de exemplo de cancelamento PÓS-CONFIRMAÇÃO na II GERES (Lagoa do Itaenga) para auditoria
  const cancelamentoPosConf = await prisma.filaDeEspera.create({
    data: {
      status: 'CANCELADO',
      prioridade: 'IDOSO',
      posicaoAtual: 3,
      previsaoDias: 0,
      dataEntrada: new Date(agoraMs - 80 * 24 * 60 * 60 * 1000),
      motivoCancelamento: '[★ PÓS-CONFIRMAÇÃO] Imprevisto de saúde na família no dia da viagem.',
      dataCancelamento: new Date(agoraMs - 1 * 24 * 60 * 60 * 1000),
      usuarioId: maria.id,
      especialidadeId: espPorSigla.get('GIN')!.id,
    },
  });

  await prisma.atendimento.create({
    data: {
      dataAgendada: '25/11/2026',
      horaAgendada: '14:00',
      local: 'Policlínica / Hospital Regional de Limoeiro (II GERES) - Sede Limoeiro | Dr(a). Helena Vasconcelos',
      realizado: false,
      comentario: 'PRESENCA_CONFIRMADA',
      filaDeEsperaId: cancelamentoPosConf.id,
    },
  });

  // 7. Verificação real do usuário demo João (11111111111) em OFT, DER e NEU
  const nomesII = GERES_PE.II.municipios.map((m) => m.nome);
  for (const siglaCheck of ['OFT', 'DER', 'NEU']) {
    const esp = espPorSigla.get(siglaCheck)!;
    const filaReal = await prisma.filaDeEspera.findMany({
      where: {
        status: 'AGUARDANDO',
        especialidadeId: esp.id,
        usuario: { municipio: { in: nomesII } },
      },
      include: {
        usuario: { select: { id: true, cpf: true, nome: true, municipio: true, dataNascimento: true } },
      },
    });
    const ordenada = ordenarECalcularFila(filaReal, esp.vagasMensais);
    const regJoao = ordenada.find((item) => item.usuario.cpf === '11111111111');
    console.log(
      `[VALIDAÇÃO DEMO - João / Limoeiro] ${siglaCheck}: Posição ${regJoao?.posicaoCalculada}ª de ${ordenada.length} | Lote ${regJoao?.loteAtendimento} | Previsão: "${regJoao?.textoPrevisao}"`
    );
  }

  const totalUsuarios = await prisma.usuario.count();
  const totalFilas = await prisma.filaDeEspera.count();
  console.log(
    `Seed concluído com sucesso! Total de pacientes: ${totalUsuarios} | Total de registros em fila: ${totalFilas}.`
  );
}

main()
  .catch((e) => {
    console.error('Erro durante o seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
