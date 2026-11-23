export interface MunicipioInfo {
  nome: string;
  populacao: number;
  codigo: string;
}

export interface InfoGeres {
  geres: string;
  codigoGeres: string;
  nomeRegiao: string;
  sede: string;
  unidadeReferencia: string;
  municipio?: string;
  populacaoMunicipio?: number;
  codigoMunicipio?: string;
}

export interface PerfilAcessoProfissional {
  perfil: 'admin_geres' | 'atendente_cidade';
  codigo: string;
  nome: string;
  geres: string;
  sede: string;
  municipio: string | null;
  populacao?: number;
}

export const POPULACAO_REFERENCIA_ITAENGA = 20000;

export const GERES_PE: Record<
  string,
  {
    geres: string;
    codigoGeres: string;
    nomeRegiao: string;
    sede: string;
    unidadeReferencia: string;
    municipios: MunicipioInfo[];
  }
> = {
  I: {
    geres: 'I GERES',
    codigoGeres: '9001',
    nomeRegiao: 'Metropolitana',
    sede: 'Recife',
    unidadeReferencia: 'Central de Regulação Metropolitana - Recife (I GERES)',
    municipios: [
      { nome: 'Recife', populacao: 1488920, codigo: '1001' },
      { nome: 'Olinda', populacao: 349976, codigo: '1002' },
      { nome: 'Jaboatão dos Guararapes', populacao: 643759, codigo: '1003' },
      { nome: 'Paulista', populacao: 342167, codigo: '1004' },
      { nome: 'Cabo de Santo Agostinho', populacao: 203216, codigo: '1005' },
      { nome: 'Camaragibe', populacao: 147771, codigo: '1006' },
      { nome: 'Vitória de Santo Antão', populacao: 134110, codigo: '1007' },
      { nome: 'Igarassu', populacao: 115196, codigo: '1008' },
      { nome: 'São Lourenço da Mata', populacao: 111243, codigo: '1009' },
      { nome: 'Abreu e Lima', populacao: 98462, codigo: '1010' },
      { nome: 'Ipojuca', populacao: 98932, codigo: '1011' },
      { nome: 'Moreno', populacao: 55268, codigo: '1012' },
      { nome: 'Glória do Goitá', populacao: 29347, codigo: '1013' },
      { nome: 'Pombos', populacao: 27148, codigo: '1014' },
      { nome: 'Itapissuma', populacao: 27791, codigo: '1015' },
      { nome: 'Ilha de Itamaracá', populacao: 24540, codigo: '1016' },
      { nome: 'Chã Grande', populacao: 20546, codigo: '1017' },
      { nome: 'Araçoiaba', populacao: 19243, codigo: '1018' },
      { nome: 'Chã de Alegria', populacao: 12984, codigo: '1019' },
      { nome: 'Fernando de Noronha', populacao: 3167, codigo: '1020' },
    ],
  },
  II: {
    geres: 'II GERES',
    codigoGeres: '9002',
    nomeRegiao: 'Mata Norte / Agreste Setentrional',
    sede: 'Limoeiro',
    unidadeReferencia: 'Policlínica / Hospital Regional de Limoeiro (II GERES)',
    municipios: [
      { nome: 'Limoeiro', populacao: 56510, codigo: '1021' },
      { nome: 'Surubim', populacao: 64120, codigo: '1022' },
      { nome: 'Carpina', populacao: 80000, codigo: '1023' },
      { nome: 'Paudalho', populacao: 56665, codigo: '1024' },
      { nome: 'Bom Jardim', populacao: 37629, codigo: '1025' },
      { nome: 'João Alfredo', populacao: 31325, codigo: '1026' },
      { nome: 'Nazaré da Mata', populacao: 30648, codigo: '1027' },
      { nome: 'Passira', populacao: 28394, codigo: '1028' },
      { nome: 'Vicência', populacao: 26359, codigo: '1029' },
      { nome: 'Orobó', populacao: 21695, codigo: '1030' },
      { nome: 'Feira Nova', populacao: 21456, codigo: '1031' },
      { nome: 'Cumaru', populacao: 15920, codigo: '1032' },
      { nome: 'Machados', populacao: 14610, codigo: '1033' },
      { nome: 'Tracunhaém', populacao: 13867, codigo: '1034' },
      { nome: 'Casinhas', populacao: 13349, codigo: '1035' },
      { nome: 'Buenos Aires', populacao: 12808, codigo: '1036' },
      { nome: 'Vertente do Lério', populacao: 7571, codigo: '1037' },
      { nome: 'Salgadinho', populacao: 5727, codigo: '1038' },
      { nome: 'Lagoa do Itaenga', populacao: 20000, codigo: '1039' },
    ],
  },
  III: {
    geres: 'III GERES',
    codigoGeres: '9003',
    nomeRegiao: 'Mata Sul',
    sede: 'Palmares',
    unidadeReferencia: 'Hospital Regional de Palmares (III GERES)',
    municipios: [
      { nome: 'Palmares', populacao: 54584, codigo: '1040' },
      { nome: 'Escada', populacao: 59878, codigo: '1041' },
      { nome: 'Barreiros', populacao: 40120, codigo: '1042' },
      { nome: 'Sirinhaém', populacao: 37811, codigo: '1043' },
      { nome: 'Ribeirão', populacao: 33349, codigo: '1044' },
      { nome: 'Catende', populacao: 32156, codigo: '1045' },
      { nome: 'Água Preta', populacao: 26429, codigo: '1046' },
      { nome: 'Tamandaré', populacao: 23561, codigo: '1047' },
      { nome: 'Rio Formoso', populacao: 20009, codigo: '1048' },
      { nome: 'Amaraji', populacao: 18908, codigo: '1049' },
      { nome: 'Gameleira', populacao: 18215, codigo: '1050' },
      { nome: 'São José da Coroa Grande', populacao: 18825, codigo: '1051' },
      { nome: 'Quipapá', populacao: 17979, codigo: '1052' },
      { nome: 'Lagoa dos Gatos', populacao: 14415, codigo: '1053' },
      { nome: 'Primavera', populacao: 13838, codigo: '1054' },
      { nome: 'Joaquim Nabuco', populacao: 13269, codigo: '1055' },
      { nome: 'São Benedito do Sul', populacao: 13167, codigo: '1056' },
      { nome: 'Cortês', populacao: 11245, codigo: '1057' },
      { nome: 'Xexéu', populacao: 11610, codigo: '1058' },
      { nome: 'Belém de Maria', populacao: 10372, codigo: '1059' },
      { nome: 'Jaqueira', populacao: 10248, codigo: '1060' },
      { nome: 'Maraial', populacao: 9359, codigo: '1061' },
    ],
  },
  IV: {
    geres: 'IV GERES',
    codigoGeres: '9004',
    nomeRegiao: 'Agreste Central',
    sede: 'Caruaru',
    unidadeReferencia: 'Hospital Mestre Vitalino / AME Caruaru (IV GERES)',
    municipios: [
      { nome: 'Caruaru', populacao: 378052, codigo: '1062' },
      { nome: 'Santa Cruz do Capibaribe', populacao: 98254, codigo: '1063' },
      { nome: 'Gravatá', populacao: 86516, codigo: '1064' },
      { nome: 'Belo Jardim', populacao: 79507, codigo: '1065' },
      { nome: 'Pesqueira', populacao: 62722, codigo: '1066' },
      { nome: 'Bezerros', populacao: 62049, codigo: '1067' },
      { nome: 'São Bento do Una', populacao: 54907, codigo: '1068' },
      { nome: 'Brejo da Madre de Deus', populacao: 48495, codigo: '1069' },
      { nome: 'Toritama', populacao: 41137, codigo: '1070' },
      { nome: 'Bonito', populacao: 37470, codigo: '1071' },
      { nome: 'São Caetano', populacao: 37126, codigo: '1072' },
      { nome: 'Agrestina', populacao: 23779, codigo: '1073' },
      { nome: 'Taquaritinga do Norte', populacao: 24736, codigo: '1074' },
      { nome: 'Cupira', populacao: 23518, codigo: '1075' },
      { nome: 'Altinho', populacao: 20674, codigo: '1076' },
      { nome: 'Panelas', populacao: 22991, codigo: '1077' },
      { nome: 'Vertentes', populacao: 21242, codigo: '1078' },
      { nome: 'São Joaquim do Monte', populacao: 20037, codigo: '1079' },
      { nome: 'Riacho das Almas', populacao: 20639, codigo: '1080' },
      { nome: 'Cachoeirinha', populacao: 19899, codigo: '1081' },
      { nome: 'Sanharó', populacao: 18624, codigo: '1082' },
      { nome: 'Camocim de São Félix', populacao: 17419, codigo: '1083' },
      { nome: 'Jataúba', populacao: 15936, codigo: '1084' },
      { nome: 'Alagoinha', populacao: 13542, codigo: '1085' },
      { nome: 'Frei Miguelinho', populacao: 13536, codigo: '1086' },
      { nome: 'Santa Maria do Cambucá', populacao: 14135, codigo: '1087' },
      { nome: 'Jurema', populacao: 13788, codigo: '1088' },
      { nome: 'Barra de Guabiraba', populacao: 12263, codigo: '1089' },
      { nome: 'Tacaimbó', populacao: 13738, codigo: '1090' },
      { nome: 'Poção', populacao: 10591, codigo: '1091' },
      { nome: 'Sairé', populacao: 10887, codigo: '1092' },
      { nome: 'Ibirajuba', populacao: 7139, codigo: '1093' },
    ],
  },
  V: {
    geres: 'V GERES',
    codigoGeres: '9005',
    nomeRegiao: 'Agreste Meridional',
    sede: 'Garanhuns',
    unidadeReferencia: 'Hospital Regional Dom Moura - Garanhuns (V GERES)',
    municipios: [
      { nome: 'Garanhuns', populacao: 142506, codigo: '1094' },
      { nome: 'Bom Conselho', populacao: 44294, codigo: '1095' },
      { nome: 'Águas Belas', populacao: 41548, codigo: '1096' },
      { nome: 'Lajedo', populacao: 39182, codigo: '1097' },
      { nome: 'Itaíba', populacao: 32650, codigo: '1098' },
      { nome: 'Caetés', populacao: 28827, codigo: '1099' },
      { nome: 'Canhotinho', populacao: 24329, codigo: '1100' },
      { nome: 'São João', populacao: 23409, codigo: '1101' },
      { nome: 'Capoeiras', populacao: 18338, codigo: '1102' },
      { nome: 'Iati', populacao: 17665, codigo: '1103' },
      { nome: 'Correntes', populacao: 17131, codigo: '1104' },
      { nome: 'Jupi', populacao: 15329, codigo: '1105' },
      { nome: 'Saloá', populacao: 13836, codigo: '1106' },
      { nome: 'Lagoa do Ouro', populacao: 11900, codigo: '1107' },
      { nome: 'Paranatama', populacao: 12199, codigo: '1108' },
      { nome: 'Jucati', populacao: 11517, codigo: '1109' },
      { nome: 'Calçado', populacao: 11093, codigo: '1110' },
      { nome: 'Angelim', populacao: 10241, codigo: '1111' },
      { nome: 'Brejão', populacao: 9079, codigo: '1112' },
      { nome: 'Palmeirina', populacao: 7031, codigo: '1113' },
      { nome: 'Terezinha', populacao: 6713, codigo: '1114' },
    ],
  },
  VI: {
    geres: 'VI GERES',
    codigoGeres: '9006',
    nomeRegiao: 'Sertão do Moxotó',
    sede: 'Arcoverde',
    unidadeReferencia: 'Hospital Regional Ruy de Barros Correia - Arcoverde (VI GERES)',
    municipios: [
      { nome: 'Arcoverde', populacao: 77742, codigo: '1115' },
      { nome: 'Buíque', populacao: 52097, codigo: '1116' },
      { nome: 'Custódia', populacao: 37575, codigo: '1117' },
      { nome: 'Petrolândia', populacao: 34161, codigo: '1118' },
      { nome: 'Sertânia', populacao: 32236, codigo: '1119' },
      { nome: 'Ibimirim', populacao: 26593, codigo: '1120' },
      { nome: 'Inajá', populacao: 25679, codigo: '1121' },
      { nome: 'Tupanatinga', populacao: 26937, codigo: '1122' },
      { nome: 'Tacaratu', populacao: 23792, codigo: '1123' },
      { nome: 'Pedra', populacao: 22795, codigo: '1124' },
      { nome: 'Venturosa', populacao: 17251, codigo: '1125' },
      { nome: 'Manari', populacao: 23708, codigo: '1126' },
      { nome: 'Jatobá', populacao: 14020, codigo: '1127' },
    ],
  },
  VII: {
    geres: 'VII GERES',
    codigoGeres: '9007',
    nomeRegiao: 'Sertão Central',
    sede: 'Salgueiro',
    unidadeReferencia: 'Hospital Regional Inácio de Sá - Salgueiro (VII GERES)',
    municipios: [
      { nome: 'Salgueiro', populacao: 62372, codigo: '1128' },
      { nome: 'Belém do São Francisco', populacao: 18301, codigo: '1129' },
      { nome: 'Serrita', populacao: 18276, codigo: '1130' },
      { nome: 'Mirandiba', populacao: 14166, codigo: '1131' },
      { nome: 'Cedro', populacao: 10518, codigo: '1132' },
      { nome: 'Terra Nova', populacao: 8920, codigo: '1133' },
      { nome: 'Verdejante', populacao: 9169, codigo: '1134' },
    ],
  },
  VIII: {
    geres: 'VIII GERES',
    codigoGeres: '9008',
    nomeRegiao: 'Sertão do São Francisco',
    sede: 'Petrolina',
    unidadeReferencia: 'UPAE / Hospital Universitário - Petrolina (VIII GERES)',
    municipios: [
      { nome: 'Petrolina', populacao: 386786, codigo: '1135' },
      { nome: 'Santa Maria da Boa Vista', populacao: 40578, codigo: '1136' },
      { nome: 'Cabrobó', populacao: 30294, codigo: '1137' },
      { nome: 'Lagoa Grande', populacao: 24088, codigo: '1138' },
      { nome: 'Afrânio', populacao: 18674, codigo: '1139' },
      { nome: 'Dormentes', populacao: 17188, codigo: '1140' },
      { nome: 'Orocó', populacao: 13613, codigo: '1141' },
    ],
  },
  IX: {
    geres: 'IX GERES',
    codigoGeres: '9009',
    nomeRegiao: 'Sertão do Araripe',
    sede: 'Ouricuri',
    unidadeReferencia: 'Hospital Regional Fernando Bezerra - Ouricuri (IX GERES)',
    municipios: [
      { nome: 'Ouricuri', populacao: 65245, codigo: '1142' },
      { nome: 'Araripina', populacao: 85088, codigo: '1143' },
      { nome: 'Bodocó', populacao: 34478, codigo: '1144' },
      { nome: 'Exu', populacao: 31843, codigo: '1145' },
      { nome: 'Trindade', populacao: 30321, codigo: '1146' },
      { nome: 'Ipubi', populacao: 29009, codigo: '1147' },
      { nome: 'Parnamirim', populacao: 18963, codigo: '1148' },
      { nome: 'Santa Filomena', populacao: 12106, codigo: '1149' },
      { nome: 'Santa Cruz', populacao: 13841, codigo: '1150' },
      { nome: 'Moreilândia', populacao: 10540, codigo: '1151' },
      { nome: 'Granito', populacao: 6967, codigo: '1152' },
    ],
  },
  X: {
    geres: 'X GERES',
    codigoGeres: '9010',
    nomeRegiao: 'Sertão do Pajeú',
    sede: 'Afogados da Ingazeira',
    unidadeReferencia: 'Hospital Regional Emília Câmara - Afogados da Ingazeira (X GERES)',
    municipios: [
      { nome: 'Afogados da Ingazeira', populacao: 40241, codigo: '1153' },
      { nome: 'São José do Egito', populacao: 31004, codigo: '1154' },
      { nome: 'Tabira', populacao: 27681, codigo: '1155' },
      { nome: 'Carnaíba', populacao: 18693, codigo: '1156' },
      { nome: 'Itapetim', populacao: 13791, codigo: '1157' },
      { nome: 'Santa Terezinha', populacao: 10244, codigo: '1158' },
      { nome: 'Iguaracy', populacao: 10935, codigo: '1159' },
      { nome: 'Tuparetama', populacao: 8076, codigo: '1160' },
      { nome: 'Brejinho', populacao: 7720, codigo: '1161' },
      { nome: 'Quixaba', populacao: 6554, codigo: '1162' },
      { nome: 'Solidão', populacao: 5666, codigo: '1163' },
      { nome: 'Ingazeira', populacao: 4765, codigo: '1164' },
    ],
  },
  XI: {
    geres: 'XI GERES',
    codigoGeres: '9011',
    nomeRegiao: 'Sertão do Alto Pajeú',
    sede: 'Serra Talhada',
    unidadeReferencia: 'Hospital Regional Prof. Agamenon Magalhães - Serra Talhada (XI GERES)',
    municipios: [
      { nome: 'Serra Talhada', populacao: 92228, codigo: '1165' },
      { nome: 'São José do Belmonte', populacao: 34843, codigo: '1166' },
      { nome: 'Floresta', populacao: 30137, codigo: '1167' },
      { nome: 'Flores', populacao: 20385, codigo: '1168' },
      { nome: 'Triunfo', populacao: 14705, codigo: '1169' },
      { nome: 'Carnaubeira da Penha', populacao: 12239, codigo: '1170' },
      { nome: 'Santa Cruz da Baixa Verde', populacao: 11567, codigo: '1171' },
      { nome: 'Betânia', populacao: 11232, codigo: '1172' },
      { nome: 'Calumbi', populacao: 5254, codigo: '1173' },
      { nome: 'Itacuruba', populacao: 4284, codigo: '1174' },
    ],
  },
  XII: {
    geres: 'XII GERES',
    codigoGeres: '9012',
    nomeRegiao: 'Mata Norte',
    sede: 'Goiana',
    unidadeReferencia: 'Hospital Belarmino Correia / UPAE Goiana (XII GERES)',
    municipios: [
      { nome: 'Goiana', populacao: 81055, codigo: '1175' },
      { nome: 'Timbaúba', populacao: 46147, codigo: '1176' },
      { nome: 'Aliança', populacao: 35741, codigo: '1177' },
      { nome: 'Condado', populacao: 24587, codigo: '1178' },
      { nome: 'Itambé', populacao: 34935, codigo: '1179' },
      { nome: 'Macaparana', populacao: 23879, codigo: '1180' },
      { nome: 'Lagoa do Carro', populacao: 17931, codigo: '1181' },
      { nome: 'São Vicente Férrer', populacao: 16677, codigo: '1182' },
      { nome: 'Itaquitinga', populacao: 16554, codigo: '1183' },
      { nome: 'Ferreiros', populacao: 15026, codigo: '1184' },
      { nome: 'Camutanga', populacao: 7796, codigo: '1185' },
    ],
  },
};

const normalizarTexto = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

const INDICE_MUNICIPIO_GERES: Record<string, InfoGeres> = {};
const INDICE_CODIGO_ACESSO: Record<string, PerfilAcessoProfissional> = {};

for (const regiao of Object.values(GERES_PE)) {
  INDICE_CODIGO_ACESSO[regiao.codigoGeres] = {
    perfil: 'admin_geres',
    codigo: regiao.codigoGeres,
    nome: `Central de Regulação — ${regiao.geres} (${regiao.sede})`,
    geres: regiao.geres,
    sede: regiao.sede,
    municipio: null,
  };

  for (const mun of regiao.municipios) {
    INDICE_MUNICIPIO_GERES[normalizarTexto(mun.nome)] = {
      geres: regiao.geres,
      codigoGeres: regiao.codigoGeres,
      nomeRegiao: regiao.nomeRegiao,
      sede: regiao.sede,
      unidadeReferencia: regiao.unidadeReferencia,
      municipio: mun.nome,
      populacaoMunicipio: mun.populacao,
      codigoMunicipio: mun.codigo,
    };

    INDICE_CODIGO_ACESSO[mun.codigo] = {
      perfil: 'atendente_cidade',
      codigo: mun.codigo,
      nome: `Atendente Municipal — ${mun.nome}`,
      geres: regiao.geres,
      sede: regiao.sede,
      municipio: mun.nome,
      populacao: mun.populacao,
    };
  }
}

export const obterGeresPorMunicipio = (municipio?: string | null): InfoGeres => {
  if (municipio) {
    const encontrado = INDICE_MUNICIPIO_GERES[normalizarTexto(municipio)];
    if (encontrado) {
      return encontrado;
    }
  }
  return INDICE_MUNICIPIO_GERES[normalizarTexto('Lagoa do Itaenga')];
};

export const autenticarCodigoProfissional = (
  codigo: string
): PerfilAcessoProfissional | null => {
  const limpo = String(codigo || '').trim();
  return INDICE_CODIGO_ACESSO[limpo] || null;
};

export const calcularVagasMunicipio = (
  populacao: number,
  vagasBaseItaenga: number
): number => {
  return Math.max(
    1,
    Math.round((populacao / POPULACAO_REFERENCIA_ITAENGA) * vagasBaseItaenga)
  );
};

export const obterMunicipiosDaGeres = (geresNome: string): MunicipioInfo[] => {
  const regiao = Object.values(GERES_PE).find((r) => r.geres === geresNome);
  return regiao ? regiao.municipios : GERES_PE.II.municipios;
};

export const calcularIdade = (dataNascimento: Date): number => {
  const hoje = new Date();
  const nascimento = new Date(dataNascimento);
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mes = hoje.getMonth() - nascimento.getMonth();

  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return idade;
};

export const ordenarECalcularFila = (pacientesFila: any[], vagasBaseItaenga: number) => {
  if (!pacientesFila || pacientesFila.length === 0) return [];

  const vagasBase = Math.max(1, vagasBaseItaenga || 10);

  const ordenarPorData = (a: any, b: any) =>
    new Date(a.dataEntrada).getTime() - new Date(b.dataEntrada).getTime();

  const geresAtual = obterGeresPorMunicipio(pacientesFila[0]?.usuario?.municipio).geres;
  const municipiosGeres = obterMunicipiosDaGeres(geresAtual);

  const filasPorMunicipio: Record<
    string,
    {
      cotaMensal: number;
      urgentes: any[];
      idosos: any[];
      regulares: any[];
    }
  > = {};

  for (const mun of municipiosGeres) {
    filasPorMunicipio[normalizarTexto(mun.nome)] = {
      cotaMensal: calcularVagasMunicipio(mun.populacao, vagasBase),
      urgentes: [],
      idosos: [],
      regulares: [],
    };
  }

  for (const p of pacientesFila) {
    const chaveMun = normalizarTexto(p.usuario?.municipio || 'Lagoa do Itaenga');
    if (!filasPorMunicipio[chaveMun]) {
      const infoMun = obterGeresPorMunicipio(p.usuario?.municipio);
      filasPorMunicipio[chaveMun] = {
        cotaMensal: calcularVagasMunicipio(
          infoMun.populacaoMunicipio || POPULACAO_REFERENCIA_ITAENGA,
          vagasBase
        ),
        urgentes: [],
        idosos: [],
        regulares: [],
      };
    }

    if (p.prioridade === 'URGENTE') {
      filasPorMunicipio[chaveMun].urgentes.push(p);
    } else if (
      p.prioridade === 'IDOSO' ||
      calcularIdade(p.usuario.dataNascimento) >= 60
    ) {
      filasPorMunicipio[chaveMun].idosos.push(p);
    } else {
      filasPorMunicipio[chaveMun].regulares.push(p);
    }
  }

  for (const grupo of Object.values(filasPorMunicipio)) {
    grupo.urgentes.sort(ordenarPorData);
    grupo.idosos.sort(ordenarPorData);
    grupo.regulares.sort(ordenarPorData);
  }

  const vagasTotaisGeres = Object.values(filasPorMunicipio).reduce(
    (acc, g) => acc + g.cotaMensal,
    0
  );

  const temPacientesRestantes = () =>
    Object.values(filasPorMunicipio).some(
      (g) => g.urgentes.length > 0 || g.idosos.length > 0 || g.regulares.length > 0
    );

  const filaAlocada: Array<{
    item: any;
    loteAtendimento: number;
    isBeiradaLote1: boolean;
    vagasMunicipio: number;
  }> = [];

  let numeroLote = 1;

  while (temPacientesRestantes()) {
    let sobrasIntermunicipaisGeres = 0;

    const alocadosNoLoteUrg: Array<{ item: any; vagasMunicipio: number }> = [];
    const alocadosNoLoteIdo: Array<{ item: any; vagasMunicipio: number }> = [];
    const alocadosNoLoteReg: Array<{ item: any; vagasMunicipio: number }> = [];

    // FASE A: Cada município preenche sua própria cota demográfica (34% Urg / 33% Idoso / 33% Regular)
    for (const grupo of Object.values(filasPorMunicipio)) {
      const cota = grupo.cotaMensal;
      let restantesCidade = cota;

      const tetoUrg = Math.max(1, Math.round(cota * 0.34));
      const reservaReg = Math.max(0, Math.round(cota * 0.33));

      const qtdUrg = Math.min(tetoUrg, grupo.urgentes.length);
      for (let i = 0; i < qtdUrg; i++) {
        alocadosNoLoteUrg.push({
          item: grupo.urgentes.shift()!,
          vagasMunicipio: cota,
        });
        restantesCidade--;
      }

      const vagasReservadasReg =
        grupo.regulares.length > 0
          ? Math.min(reservaReg, grupo.regulares.length)
          : 0;
      const limiteIdo = Math.max(0, restantesCidade - vagasReservadasReg);
      const qtdIdo = Math.min(limiteIdo, grupo.idosos.length);

      for (let i = 0; i < qtdIdo; i++) {
        alocadosNoLoteIdo.push({
          item: grupo.idosos.shift()!,
          vagasMunicipio: cota,
        });
        restantesCidade--;
      }

      const qtdReg = Math.min(restantesCidade, grupo.regulares.length);
      for (let i = 0; i < qtdReg; i++) {
        alocadosNoLoteReg.push({
          item: grupo.regulares.shift()!,
          vagasMunicipio: cota,
        });
        restantesCidade--;
      }

      while (
        restantesCidade > 0 &&
        (grupo.idosos.length > 0 || grupo.urgentes.length > 0)
      ) {
        if (grupo.idosos.length > 0) {
          alocadosNoLoteIdo.push({
            item: grupo.idosos.shift()!,
            vagasMunicipio: cota,
          });
        } else if (grupo.urgentes.length > 0) {
          alocadosNoLoteUrg.push({
            item: grupo.urgentes.shift()!,
            vagasMunicipio: cota,
          });
        }
        restantesCidade--;
      }

      sobrasIntermunicipaisGeres += restantesCidade;
    }

    // FASE B: Repasse Intermunicipal — distribui as vagas ociosas para outros municípios da mesma GERES
    while (sobrasIntermunicipaisGeres > 0 && temPacientesRestantes()) {
      let grupoEscolhido: {
        cotaMensal: number;
        lista: any[];
        tipo: 'URG' | 'IDO' | 'REG';
      } | null = null;

      for (const tipo of ['URG', 'IDO', 'REG'] as const) {
        let maisAntigoTime = Infinity;
        for (const g of Object.values(filasPorMunicipio)) {
          const lista =
            tipo === 'URG'
              ? g.urgentes
              : tipo === 'IDO'
              ? g.idosos
              : g.regulares;
          if (lista.length > 0) {
            const t = new Date(lista[0].dataEntrada).getTime();
            if (t < maisAntigoTime) {
              maisAntigoTime = t;
              grupoEscolhido = { cotaMensal: g.cotaMensal, lista, tipo };
            }
          }
        }
        if (grupoEscolhido) break;
      }

      if (!grupoEscolhido) break;

      const pacienteRepassado = grupoEscolhido.lista.shift()!;
      if (grupoEscolhido.tipo === 'URG') {
        alocadosNoLoteUrg.push({
          item: pacienteRepassado,
          vagasMunicipio: grupoEscolhido.cotaMensal,
        });
      } else if (grupoEscolhido.tipo === 'IDO') {
        alocadosNoLoteIdo.push({
          item: pacienteRepassado,
          vagasMunicipio: grupoEscolhido.cotaMensal,
        });
      } else {
        alocadosNoLoteReg.push({
          item: pacienteRepassado,
          vagasMunicipio: grupoEscolhido.cotaMensal,
        });
      }

      sobrasIntermunicipaisGeres--;
    }

    alocadosNoLoteUrg.sort((a, b) => ordenarPorData(a.item, b.item));
    alocadosNoLoteIdo.sort((a, b) => ordenarPorData(a.item, b.item));
    alocadosNoLoteReg.sort((a, b) => ordenarPorData(a.item, b.item));

    alocadosNoLoteUrg.forEach((registro, idx) => {
      filaAlocada.push({
        item: registro.item,
        vagasMunicipio: registro.vagasMunicipio,
        loteAtendimento: numeroLote,
        isBeiradaLote1:
          numeroLote === 1 && idx === alocadosNoLoteUrg.length - 1,
      });
    });

    alocadosNoLoteIdo.forEach((registro, idx) => {
      filaAlocada.push({
        item: registro.item,
        vagasMunicipio: registro.vagasMunicipio,
        loteAtendimento: numeroLote,
        isBeiradaLote1:
          numeroLote === 1 && idx === alocadosNoLoteIdo.length - 1,
      });
    });

    alocadosNoLoteReg.forEach((registro, idx) => {
      filaAlocada.push({
        item: registro.item,
        vagasMunicipio: registro.vagasMunicipio,
        loteAtendimento: numeroLote,
        isBeiradaLote1:
          numeroLote === 1 && idx === alocadosNoLoteReg.length - 1,
      });
    });

    numeroLote++;
  }

  return filaAlocada.map(
    ({ item, loteAtendimento, isBeiradaLote1, vagasMunicipio }, index) => {
      const posicaoCalculada = index + 1;
      const loteN = loteAtendimento || 1;
      let textoPrevisao = '';
      let previsaoDias = loteN * 30;

      if (item.prioridade === 'URGENTE') {
        previsaoDias = loteN * 7;
        textoPrevisao =
          loteN === 1 ? '1 semana (Encaixe imediato)' : `~${loteN} semanas`;
      } else if (loteN === 1) {
        previsaoDias = 30;
        textoPrevisao = isBeiradaLote1
          ? 'Possível entrada na próxima regulação'
          : 'Aguardando próxima regulação';
      } else {
        previsaoDias = loteN * 30;
        textoPrevisao = `~${loteN} meses`;
      }

      return {
        ...item,
        posicaoCalculada,
        loteAtendimento: loteN,
        isBeiradaLote1,
        previsaoDias,
        textoPrevisao,
        vagasBaseEspecialidade: vagasBase,
        vagasMunicipio,
        vagasMensais: vagasTotaisGeres,
      };
    }
  );
};
