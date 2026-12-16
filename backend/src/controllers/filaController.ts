import { Request, Response } from 'express';
import { fakerPT_BR as faker } from '@faker-js/faker';
import { prisma } from '../lib/prisma';
import {
  ordenarECalcularFila,
  obterGeresPorMunicipio,
  obterMunicipiosDaGeres,
  calcularVagasMunicipio,
  GERES_PE,
} from '../utils/regulacaoPE';

function agendamentoJaPassou(dataAgendada?: string | null, horaAgendada?: string | null): boolean {
  if (!dataAgendada) return false;
  const partesData = dataAgendada.trim().split('/');
  if (partesData.length !== 3) return false;

  const dia = Number(partesData[0]);
  const mes = Number(partesData[1]);
  const ano = Number(partesData[2]);
  if (!dia || !mes || !ano) return false;

  let hora = 23;
  let minuto = 59;
  if (horaAgendada && horaAgendada.includes(':')) {
    const [hStr, mStr] = horaAgendada.trim().split(':');
    const hNum = Number(hStr);
    const mNum = Number(mStr);
    if (!Number.isNaN(hNum) && !Number.isNaN(mNum)) {
      hora = hNum;
      minuto = mNum;
    }
  }

  const dataHoraAgendamento = new Date(ano, mes - 1, dia, hora, minuto, 0, 0);
  if (Number.isNaN(dataHoraAgendamento.getTime())) return false;

  return dataHoraAgendamento.getTime() < Date.now();
}

function gerarDataAgendamentoPorPrioridade(
  prioridade: string,
  indiceBalanceamento?: number
): string {
  const hoje = new Date();
  let diasAdicionar: number;

  if (prioridade === 'URGENTE') {
    // Faixa de 1 a 7 dias (balanceamento uniforme por dia)
    diasAdicionar =
      indiceBalanceamento !== undefined
        ? 1 + (indiceBalanceamento % 7)
        : faker.number.int({ min: 1, max: 7 });
  } else {
    // IDOSO e REGULAR compartilham a faixa de 8 a 20 dias (13 dias),
    // balanceados proporcionalmente para manter distribuição equivalente por dia
    diasAdicionar =
      indiceBalanceamento !== undefined
        ? 8 + (indiceBalanceamento % 13)
        : faker.number.int({ min: 8, max: 20 });
  }

  const dataFutura = new Date(
    hoje.getFullYear(),
    hoje.getMonth(),
    hoje.getDate() + diasAdicionar
  );

  const dia = String(dataFutura.getDate()).padStart(2, '0');
  const mes = String(dataFutura.getMonth() + 1).padStart(2, '0');
  const ano = dataFutura.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

function normalizarTexto(txt?: string | null): string {
  return String(txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function extrairLocalEMedico(
  localBruto: string | null | undefined,
  infoGeres: { unidadeReferencia: string; sede: string }
): { local: string; medico: string } {
  let localLimpo = `${infoGeres.unidadeReferencia} - Sede ${infoGeres.sede}`;
  let medicoExtraido = 'Equipe Médica Especializada';

  if (localBruto) {
    if (localBruto.includes(' | ')) {
      const partes = localBruto.split(' | ');
      localLimpo = partes[0];
      medicoExtraido = partes[1] || medicoExtraido;
    } else if (localBruto.includes(' - Dr(a). ')) {
      const partes = localBruto.split(' - Dr(a). ');
      localLimpo = partes[0];
      medicoExtraido = `Dr(a). ${partes[1]}`;
    } else {
      localLimpo = localBruto;
    }
  }

  return { local: localLimpo, medico: medicoExtraido };
}

function parseDataHoraAgendamento(
  dataAgendada?: string | null,
  horaAgendada?: string | null
): number {
  if (!dataAgendada) return 0;
  const partes = dataAgendada.trim().split('/');
  if (partes.length !== 3) return 0;
  const dia = Number(partes[0]);
  const mes = Number(partes[1]);
  const ano = Number(partes[2]);
  if (!dia || !mes || !ano) return 0;
  let hora = 0;
  let minuto = 0;
  if (horaAgendada && horaAgendada.includes(':')) {
    const [h, m] = horaAgendada.trim().split(':');
    hora = Number(h) || 0;
    minuto = Number(m) || 0;
  }
  return new Date(ano, mes - 1, dia, hora, minuto, 0, 0).getTime();
}

export const listarFila = async (req: Request, res: Response): Promise<any> => {
  try {
    const sigla = String(req.params.sigla || '');
    const perfil = req.query.perfil ? String(req.query.perfil) : '';
    const municipioFiltro = req.query.municipio ? String(req.query.municipio) : '';
    let geresQuery = req.query.geres ? String(req.query.geres) : null;

    if (!geresQuery && municipioFiltro) {
      geresQuery = obterGeresPorMunicipio(municipioFiltro).geres;
    }

    const geresAlvo = geresQuery || 'II GERES';
    const nomesMunicipiosGeres = obterMunicipiosDaGeres(geresAlvo).map((m) => m.nome);

    const filaGeres = await prisma.filaDeEspera.findMany({
      where: {
        status: 'AGUARDANDO',
        especialidade: {
          sigla: sigla.toUpperCase(),
        },
        usuario: {
          municipio: { in: nomesMunicipiosGeres },
        },
      },
      include: {
        usuario: {
          select: {
            id: true,
            nome: true,
            cpf: true,
            municipio: true,
            dataNascimento: true,
          },
        },
        especialidade: true,
      },
    });

    if (!filaGeres || filaGeres.length === 0) {
      return res.status(200).json([]);
    }

    const vagasBase = filaGeres[0].especialidade.vagasMensais;
    const filaCalculada = ordenarECalcularFila(filaGeres, vagasBase);
    const totalFilaRegional = filaCalculada.length;

    const filaComTotais = filaCalculada.map((item) => ({
      ...item,
      totalFilaRegional,
    }));

    // Isolamento de privacidade municipal (LGPD): contas de município recebem apenas os próprios
    // munícipes, preservando a posição exata na fila regional sem expor dados de outras cidades.
    if (perfil === 'atendente_cidade' && municipioFiltro) {
      const normalizar = (txt: string) =>
        txt
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .trim()
          .toLowerCase();
      const alvoNorm = normalizar(municipioFiltro);
      const apenasMunicipio = filaComTotais.filter(
        (item) => normalizar(item.usuario?.municipio || '') === alvoNorm
      );
      return res.status(200).json(apenasMunicipio);
    }

    return res.status(200).json(filaComTotais);
  } catch (error) {
    console.error('Erro no listarFila:', error);
    return res.status(500).json({ error: 'Erro interno ao listar a fila.' });
  }
};

export const aprovarLoteMes = async (req: Request, res: Response): Promise<any> => {
  try {
    const perfil = req.body?.perfil
      ? String(req.body.perfil)
      : req.query.perfil
      ? String(req.query.perfil)
      : '';

    if (perfil === 'atendente_cidade') {
      return res.status(403).json({
        error: 'A liberação do lote mensal é de responsabilidade exclusiva da Central GERES.',
      });
    }

    const sigla = String(req.params.sigla || '');
    const geresAlvo = req.query.geres
      ? String(req.query.geres)
      : req.body?.geres
      ? String(req.body.geres)
      : 'II GERES';

    const nomesMunicipiosGeres = obterMunicipiosDaGeres(geresAlvo).map((m) => m.nome);

    const filaGeres = await prisma.filaDeEspera.findMany({
      where: {
        status: 'AGUARDANDO',
        especialidade: {
          sigla: sigla.toUpperCase(),
        },
        usuario: {
          municipio: { in: nomesMunicipiosGeres },
        },
      },
      include: {
        usuario: true,
        especialidade: true,
      },
    });

    if (!filaGeres || filaGeres.length === 0) {
      return res.status(404).json({
        error: `Nenhum paciente aguardando nesta especialidade na ${geresAlvo}.`,
      });
    }

    const especialidade = filaGeres[0].especialidade;
    const vagasBase = especialidade.vagasMensais;

    const filaOrdenada = ordenarECalcularFila(filaGeres, vagasBase);
    const loteParaAprovar = filaOrdenada.filter((item) => item.loteAtendimento === 1);

    const pacientesAprovados = [];
    let idxUrgente = 0;
    let idxIdoso = 0;
    let idxRegular = 0;

    for (const registro of loteParaAprovar) {
      await prisma.filaDeEspera.update({
        where: { id: registro.id },
        data: {
          status: 'VEZ',
          posicaoAtual: registro.posicaoCalculada,
          previsaoDias: registro.previsaoDias,
        },
      });

      const indiceGrupo =
        registro.prioridade === 'URGENTE'
          ? idxUrgente++
          : registro.prioridade === 'IDOSO'
          ? idxIdoso++
          : idxRegular++;

      const dataAgendada = gerarDataAgendamentoPorPrioridade(
        registro.prioridade,
        indiceGrupo
      );

      const horas = faker.number.int({ min: 8, max: 17 }).toString().padStart(2, '0');
      const minutos = faker.helpers.arrayElement(['00', '15', '30', '45']);
      const horaAgendada = `${horas}:${minutos}`;

      const medico = `Dr(a). ${faker.person.lastName()}`;
      const infoGeres = obterGeresPorMunicipio(registro.usuario.municipio);
      const local = `${infoGeres.unidadeReferencia} - Sede ${infoGeres.sede}`;

      await prisma.atendimento.create({
        data: {
          dataAgendada,
          horaAgendada,
          local: `${local} | ${medico}`,
          filaDeEsperaId: registro.id,
        },
      });

      pacientesAprovados.push({
        numeroRegistro: registro.numeroRegistro,
        posicao: registro.posicaoCalculada,
        nome: registro.usuario.nome,
        cpf: registro.usuario.cpf,
        prioridade: registro.prioridade,
        municipio: registro.usuario.municipio,
        geres: infoGeres.geres,
        dataAgendada,
        horaAgendada,
        local,
        medico,
      });
    }

    return res.status(200).json({
      message: `Lote mensal demográfico de ${especialidade.nome} (${geresAlvo}) regulado com sucesso!`,
      geres: geresAlvo,
      especialidade: especialidade.nome,
      vagasMensais: filaOrdenada[0]?.vagasMensais || loteParaAprovar.length,
      totalAprovados: pacientesAprovados.length,
      aprovados: pacientesAprovados,
    });
  } catch (error) {
    console.error('Erro no aprovarLoteMes:', error);
    return res.status(500).json({ error: 'Erro interno ao aprovar o lote do mês.' });
  }
};

export const adicionarSolicitacao = async (req: Request, res: Response): Promise<any> => {
  try {
    const { cpf, sigla, prioridade, geres, municipio, perfil } = req.body;

    if (!cpf || !sigla || !prioridade) {
      return res.status(400).json({
        error: 'CPF, sigla da especialidade e prioridade são obrigatórios.',
      });
    }

    const cpfLimpo = String(cpf).trim();
    if (!/^\d{11}$/.test(cpfLimpo)) {
      return res.status(400).json({
        error: 'CPF inválido. Informe exatamente 11 números.',
      });
    }

    const regiaoEncontrada = Object.values(GERES_PE).find((r) => r.geres === geres);
    const municipioDefinido =
      municipio || (regiaoEncontrada ? regiaoEncontrada.sede : 'Lagoa do Itaenga');

    if (perfil === 'admin_geres' && geres && municipio) {
      const geresDoMun = obterGeresPorMunicipio(municipio).geres;
      if (geresDoMun !== geres) {
        return res.status(403).json({
          error: `O município ${municipio} não pertence à jurisdição da ${geres}.`,
        });
      }
    }

    let usuario = await prisma.usuario.findUnique({
      where: { cpf: cpfLimpo },
    });

    if (!usuario) {
      usuario = await prisma.usuario.create({
        data: {
          cpf: cpfLimpo,
          nome: faker.person.fullName(),
          email: faker.internet.email(),
          municipio: municipioDefinido,
          dataNascimento:
            prioridade === 'IDOSO'
              ? faker.date.birthdate({ min: 60, max: 85, mode: 'age' })
              : faker.date.birthdate({ min: 18, max: 58, mode: 'age' }),
        },
      });
    } else if (perfil === 'admin_geres' && geres) {
      const geresPaciente = obterGeresPorMunicipio(usuario.municipio).geres;
      if (geresPaciente !== geres) {
        return res.status(403).json({
          error: `Este CPF pertence a um paciente cadastrado em ${usuario.municipio} (${geresPaciente}), fora da jurisdição da ${geres}.`,
        });
      }
    } else if (municipio) {
      if (normalizarTexto(usuario.municipio) !== normalizarTexto(municipio)) {
        return res.status(403).json({
          error: `Este CPF pertence a um paciente cadastrado em ${usuario.municipio}. A inclusão é permitida apenas para residentes de ${municipio}.`,
        });
      }
    }

    const especialidade = await prisma.especialidade.findFirst({
      where: { sigla: String(sigla).toUpperCase() },
    });

    if (!especialidade) {
      return res.status(404).json({ error: 'Especialidade não encontrada.' });
    }

    const jaNaFila = await prisma.filaDeEspera.findFirst({
      where: {
        usuarioId: usuario.id,
        especialidadeId: especialidade.id,
        status: 'AGUARDANDO',
      },
    });

    if (jaNaFila) {
      return res.status(400).json({
        error: 'Este paciente já possui uma solicitação AGUARDANDO para esta especialidade.',
      });
    }

    const novoRegistro = await prisma.filaDeEspera.create({
      data: {
        status: 'AGUARDANDO',
        prioridade: prioridade as 'REGULAR' | 'IDOSO' | 'URGENTE',
        posicaoAtual: 0,
        previsaoDias: 30,
        dataEntrada: new Date(),
        usuarioId: usuario.id,
        especialidadeId: especialidade.id,
      },
      include: {
        usuario: true,
        especialidade: true,
      },
    });

    return res.status(201).json({
      message: 'Solicitação adicionada à fila com sucesso!',
      solicitacao: novoRegistro,
    });
  } catch (error) {
    console.error('Erro no adicionarSolicitacao:', error);
    return res.status(500).json({ error: 'Erro interno ao adicionar solicitação na fila.' });
  }
};

export const listarMinhasFilas = async (req: Request, res: Response): Promise<any> => {
  try {
    const cpf = String(req.params.cpf || '');

    const minhasFilas = await prisma.filaDeEspera.findMany({
      where: {
        usuario: { cpf },
        status: { in: ['AGUARDANDO', 'VEZ'] },
      },
      include: {
        especialidade: true,
        usuario: true,
        atendimentos: true,
      },
      orderBy: {
        numeroRegistro: 'asc',
      },
    });

    if (!minhasFilas || minhasFilas.length === 0) {
      return res.status(200).json([]);
    }

    const resultadoFinal = [];

    for (const minhaFila of minhasFilas) {
      const infoGeres = obterGeresPorMunicipio(minhaFila.usuario.municipio);
      const vagasBase = minhaFila.especialidade.vagasMensais;

      if (minhaFila.status === 'VEZ') {
        const ultimoAtendimento =
          minhaFila.atendimentos[minhaFila.atendimentos.length - 1] || null;

        if (
          ultimoAtendimento &&
          agendamentoJaPassou(ultimoAtendimento.dataAgendada, ultimoAtendimento.horaAgendada)
        ) {
          await prisma.filaDeEspera.update({
            where: { id: minhaFila.id },
            data: { status: 'CONCLUIDO' },
          });

          if (
            ultimoAtendimento.comentario === 'PRESENCA_CONFIRMADA' &&
            !ultimoAtendimento.realizado
          ) {
            await prisma.atendimento.update({
              where: { id: ultimoAtendimento.id },
              data: { realizado: true },
            });
          }
          continue;
        }

        const { local: localLimpo, medico: medicoExtraido } = extrairLocalEMedico(
          ultimoAtendimento?.local,
          infoGeres
        );

        const presencaConfirmada = Boolean(
          ultimoAtendimento?.comentario === 'PRESENCA_CONFIRMADA' ||
            ultimoAtendimento?.realizado
        );

        resultadoFinal.push({
          id: minhaFila.id,
          numeroRegistro: minhaFila.numeroRegistro,
          status: 'VEZ',
          presencaConfirmada,
          especialidade: {
            nome: minhaFila.especialidade.nome,
            sigla: minhaFila.especialidade.sigla,
            vagasMensais: vagasBase,
          },
          prioridade: minhaFila.prioridade,
          geres: infoGeres.geres,
          sedeGeres: infoGeres.sede,
          municipio: minhaFila.usuario.municipio,
          dataEntrada: minhaFila.dataEntrada,
          atendimento: ultimoAtendimento
            ? {
                id: ultimoAtendimento.id,
                dataAgendada: ultimoAtendimento.dataAgendada,
                horaAgendada: ultimoAtendimento.horaAgendada,
                local: localLimpo,
                medico: medicoExtraido,
                presencaConfirmada,
              }
            : null,
        });
        continue;
      }

      const nomesMunicipiosGeres = obterMunicipiosDaGeres(infoGeres.geres).map(
        (m) => m.nome
      );

      const filaDaMesmaGeres = await prisma.filaDeEspera.findMany({
        where: {
          status: 'AGUARDANDO',
          especialidadeId: minhaFila.especialidadeId,
          usuario: {
            municipio: { in: nomesMunicipiosGeres },
          },
        },
        include: {
          usuario: {
            select: {
              id: true,
              nome: true,
              cpf: true,
              municipio: true,
              dataNascimento: true,
            },
          },
        },
      });

      const filaOrdenada = ordenarECalcularFila(filaDaMesmaGeres, vagasBase);
      const meuRegistroCalculado = filaOrdenada.find((item) => item.id === minhaFila.id);

      if (meuRegistroCalculado) {
        resultadoFinal.push({
          id: minhaFila.id,
          numeroRegistro: minhaFila.numeroRegistro,
          status: 'AGUARDANDO',
          especialidade: {
            nome: minhaFila.especialidade.nome,
            sigla: minhaFila.especialidade.sigla,
            vagasMensais: meuRegistroCalculado.vagasMunicipio || vagasBase,
          },
          vagasMensais: meuRegistroCalculado.vagasMunicipio || vagasBase,
          vagasTotaisGeres: meuRegistroCalculado.vagasMensais,
          posicaoCalculada: meuRegistroCalculado.posicaoCalculada,
          total: filaOrdenada.length,
          prioridade: minhaFila.prioridade,
          previsaoDias: meuRegistroCalculado.previsaoDias,
          textoPrevisao: meuRegistroCalculado.textoPrevisao,
          geres: infoGeres.geres,
          sedeGeres: infoGeres.sede,
          municipio: minhaFila.usuario.municipio,
          dataEntrada: minhaFila.dataEntrada,
        });
      }
    }

    // Ordenação determinística: VEZ pela data agendada mais próxima;
    // AGUARDANDO pela menor previsão (dias), depois menor posição e menor nº de registro
    resultadoFinal.sort((a: any, b: any) => {
      if (a.status === 'VEZ' && b.status !== 'VEZ') return -1;
      if (a.status !== 'VEZ' && b.status === 'VEZ') return 1;

      if (a.status === 'VEZ' && b.status === 'VEZ') {
        const tA = a.atendimento
          ? parseDataHoraAgendamento(a.atendimento.dataAgendada, a.atendimento.horaAgendada)
          : Number.MAX_SAFE_INTEGER;
        const tB = b.atendimento
          ? parseDataHoraAgendamento(b.atendimento.dataAgendada, b.atendimento.horaAgendada)
          : Number.MAX_SAFE_INTEGER;
        if (tA !== tB) return tA - tB;
        return (a.numeroRegistro || 0) - (b.numeroRegistro || 0);
      }

      const prevA = a.previsaoDias ?? Number.MAX_SAFE_INTEGER;
      const prevB = b.previsaoDias ?? Number.MAX_SAFE_INTEGER;
      if (prevA !== prevB) return prevA - prevB;

      const posA = a.posicaoCalculada ?? Number.MAX_SAFE_INTEGER;
      const posB = b.posicaoCalculada ?? Number.MAX_SAFE_INTEGER;
      if (posA !== posB) return posA - posB;

      return (a.numeroRegistro || 0) - (b.numeroRegistro || 0);
    });

    return res.status(200).json(resultadoFinal);
  } catch (error) {
    console.error('Erro no listarMinhasFilas:', error);
    return res.status(500).json({ error: 'Erro interno ao listar minhas filas.' });
  }
};

export const confirmarPresenca = async (req: Request, res: Response): Promise<any> => {
  try {
    const id = String(req.params.id || '');

    const registro = await prisma.filaDeEspera.findUnique({
      where: { id },
      include: { atendimentos: true },
    });

    if (!registro) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    await prisma.atendimento.updateMany({
      where: { filaDeEsperaId: id },
      data: {
        comentario: 'PRESENCA_CONFIRMADA',
      },
    });

    return res.status(200).json({
      message: 'Presença confirmada com sucesso! Aguardando o dia do atendimento.',
      presencaConfirmada: true,
    });
  } catch (error) {
    console.error('Erro no confirmarPresenca:', error);
    return res.status(500).json({ error: 'Erro interno ao confirmar presença.' });
  }
};

export const cancelarSolicitacao = async (req: Request, res: Response): Promise<any> => {
  try {
    const id = String(req.params.id || '');
    const {
      motivo,
      posConfirmacao,
      realizadoPorPerfil,
      municipioOperador,
      geresOperador,
    } = req.body;

    if (!motivo || !String(motivo).trim()) {
      return res.status(400).json({
        error: 'É obrigatório informar o motivo do cancelamento.',
      });
    }

    const registro = await prisma.filaDeEspera.findUnique({
      where: { id },
      include: { especialidade: true, usuario: true, atendimentos: true },
    });

    if (!registro) {
      return res.status(404).json({ error: 'Solicitação não encontrada na fila.' });
    }

    if (realizadoPorPerfil === 'atendente_cidade') {
      if (
        !municipioOperador ||
        normalizarTexto(registro.usuario.municipio) !== normalizarTexto(municipioOperador)
      ) {
        return res.status(403).json({
          error:
            'A unidade municipal só pode cancelar solicitações de pacientes residentes no próprio município.',
        });
      }
    } else if (realizadoPorPerfil === 'admin_geres') {
      const geresPaciente = obterGeresPorMunicipio(registro.usuario.municipio).geres;
      if (!geresOperador || geresPaciente !== geresOperador) {
        return res.status(403).json({
          error: `A Central ${geresOperador || 'GERES'} só pode cancelar solicitações de municípios da sua regional.`,
        });
      }
    }

    const jaTinhaConfirmado =
      Boolean(posConfirmacao) ||
      registro.atendimentos?.some(
        (a) => a.comentario === 'PRESENCA_CONFIRMADA' || a.realizado
      );

    if (jaTinhaConfirmado && registro.atendimentos?.length > 0) {
      await prisma.atendimento.updateMany({
        where: { filaDeEsperaId: id },
        data: { comentario: 'PRESENCA_CONFIRMADA' },
      });
    }

    const motivoLimpo = String(motivo).trim();
    const prefixoMunicipal =
      'Cancelamento solicitado pelo paciente, realizado pelo perfil municipal';
    const prefixoRegional =
      'Cancelamento solicitado pelo paciente, realizado pelo perfil regional (GERES)';

    let motivoFormatado = motivoLimpo;
    if (realizadoPorPerfil === 'atendente_cidade') {
      motivoFormatado = motivoLimpo.startsWith(prefixoMunicipal)
        ? motivoLimpo
        : `${prefixoMunicipal} — ${motivoLimpo}`;
    } else if (realizadoPorPerfil === 'admin_geres') {
      motivoFormatado = motivoLimpo.startsWith(prefixoRegional)
        ? motivoLimpo
        : `${prefixoRegional} — ${motivoLimpo}`;
    }

    const motivoSalvo = jaTinhaConfirmado
      ? `[★ PÓS-CONFIRMAÇÃO] ${motivoFormatado}`
      : motivoFormatado;

    const atualizado = await prisma.filaDeEspera.update({
      where: { id },
      data: {
        status: 'CANCELADO',
        motivoCancelamento: motivoSalvo,
        dataCancelamento: new Date(),
      },
      include: {
        usuario: true,
        especialidade: true,
      },
    });

    // Se a solicitação cancelada já estava agendada (VEZ) e a data ainda é futura,
    // repassa automaticamente a vaga exclusivamente para um paciente URGENTE aguardando
    // na mesma especialidade/GERES (priorizando o mesmo município e depois a regional).
    // Se não houver urgência aguardando, mantém o comportamento padrão (sem puxar idoso/regular).
    let vagaRepassadaUrgencia = false;
    if (registro.status === 'VEZ') {
      const ultimoAtendimento =
        registro.atendimentos && registro.atendimentos.length > 0
          ? registro.atendimentos[registro.atendimentos.length - 1]
          : null;

      const dataAindaValida =
        !ultimoAtendimento ||
        !agendamentoJaPassou(ultimoAtendimento.dataAgendada, ultimoAtendimento.horaAgendada);

      if (dataAindaValida) {
        const infoGeres = obterGeresPorMunicipio(registro.usuario.municipio);
        const nomesMunicipiosGeres = obterMunicipiosDaGeres(infoGeres.geres).map((m) => m.nome);

        const urgentesAguardando = await prisma.filaDeEspera.findMany({
          where: {
            status: 'AGUARDANDO',
            prioridade: 'URGENTE',
            especialidadeId: registro.especialidadeId,
            usuarioId: { not: registro.usuarioId },
            usuario: {
              municipio: { in: nomesMunicipiosGeres },
            },
          },
          include: {
            usuario: { select: { municipio: true } },
          },
          orderBy: {
            dataEntrada: 'asc',
          },
        });

        if (urgentesAguardando.length > 0) {
          const munOrigemNorm = registro.usuario.municipio
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .toLowerCase();

          const urgenteMesmoMunicipio = urgentesAguardando.find(
            (u) =>
              u.usuario.municipio
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .trim()
                .toLowerCase() === munOrigemNorm
          );

          const proximoUrgente = urgenteMesmoMunicipio || urgentesAguardando[0];

          const dataRepasse =
            ultimoAtendimento?.dataAgendada || gerarDataAgendamentoPorPrioridade('URGENTE');
          const horaRepasse =
            ultimoAtendimento?.horaAgendada ||
            `${faker.number.int({ min: 8, max: 17 }).toString().padStart(2, '0')}:${faker.helpers.arrayElement(['00', '15', '30', '45'])}`;
          const localRepasse =
            ultimoAtendimento?.local ||
            `${infoGeres.unidadeReferencia} - Sede ${infoGeres.sede} | Dr(a). ${faker.person.lastName()}`;

          await prisma.filaDeEspera.update({
            where: { id: proximoUrgente.id },
            data: {
              status: 'VEZ',
              posicaoAtual: 1,
              previsaoDias: 0,
            },
          });

          await prisma.atendimento.create({
            data: {
              dataAgendada: dataRepasse,
              horaAgendada: horaRepasse,
              local: localRepasse,
              filaDeEsperaId: proximoUrgente.id,
            },
          });

          vagaRepassadaUrgencia = true;
        }
      }
    }

    return res.status(200).json({
      message: 'Solicitação cancelada com sucesso.',
      solicitacao: atualizado,
      canceladoAposConfirmacao: jaTinhaConfirmado,
      vagaRepassadaUrgencia,
    });
  } catch (error) {
    console.error('Erro no cancelarSolicitacao:', error);
    return res.status(500).json({ error: 'Erro interno ao cancelar solicitação.' });
  }
};

export const listarCancelamentos = async (req: Request, res: Response): Promise<any> => {
  try {
    const municipio = req.query.municipio ? String(req.query.municipio) : '';
    const geres = req.query.geres ? String(req.query.geres) : '';
    const perfil = req.query.perfil ? String(req.query.perfil) : '';

    const cancelados = await prisma.filaDeEspera.findMany({
      where: {
        status: 'CANCELADO',
      },
      include: {
        usuario: {
          select: {
            id: true,
            nome: true,
            cpf: true,
            municipio: true,
          },
        },
        especialidade: {
          select: {
            id: true,
            nome: true,
            sigla: true,
          },
        },
        atendimentos: true,
      },
      orderBy: {
        dataCancelamento: 'desc',
      },
    });

    let filtrados = cancelados;

    if (perfil === 'admin_geres' && geres) {
      filtrados = cancelados.filter(
        (item) => obterGeresPorMunicipio(item.usuario.municipio).geres === geres
      );
    } else if (perfil === 'atendente_cidade' && municipio) {
      filtrados = cancelados.filter(
        (item) =>
          item.usuario.municipio.trim().toLowerCase() === municipio.trim().toLowerCase()
      );
    }

    const formatados = filtrados.map((item) => {
      const prefixo = '[★ PÓS-CONFIRMAÇÃO] ';
      const temPrefixo = item.motivoCancelamento?.startsWith(prefixo) || false;
      const temAtendimentoConfirmado =
        item.atendimentos?.some(
          (a) => a.comentario === 'PRESENCA_CONFIRMADA' || a.realizado
        ) || false;

      const canceladoAposConfirmacao = temPrefixo || temAtendimentoConfirmado;
      const motivoLimpo = temPrefixo
        ? item.motivoCancelamento!.slice(prefixo.length)
        : item.motivoCancelamento;

      const ultimoAtendimento =
        item.atendimentos && item.atendimentos.length > 0
          ? item.atendimentos[item.atendimentos.length - 1]
          : null;

      return {
        ...item,
        motivoCancelamento: motivoLimpo,
        canceladoAposConfirmacao,
        dataAgendadaExame: ultimoAtendimento?.dataAgendada || null,
        horaAgendadaExame: ultimoAtendimento?.horaAgendada || null,
      };
    });

    return res.status(200).json(formatados);
  } catch (error) {
    console.error('Erro no listarCancelamentos:', error);
    return res.status(500).json({ error: 'Erro interno ao listar cancelamentos.' });
  }
};

export const analisarCancelamentos = async (req: Request, res: Response): Promise<any> => {
  try {
    const geres = req.query.geres ? String(req.query.geres) : 'II GERES';
    const siglaParam = req.query.sigla ? String(req.query.sigla).toUpperCase() : 'TODAS';

    const municipiosGeres = obterMunicipiosDaGeres(geres);
    const nomesMunicipios = municipiosGeres.map((m) => m.nome);

    const especialidades = await prisma.especialidade.findMany({
      where: siglaParam !== 'TODAS' ? { sigla: siglaParam } : undefined,
    });

    const cancelados = await prisma.filaDeEspera.findMany({
      where: {
        status: 'CANCELADO',
        usuario: {
          municipio: { in: nomesMunicipios },
        },
        ...(siglaParam !== 'TODAS'
          ? { especialidade: { sigla: siglaParam } }
          : {}),
      },
      include: {
        usuario: { select: { municipio: true } },
        atendimentos: true,
      },
    });

    const contagemPorMunicipio: Record<
      string,
      { total: number; posConfirmacao: number }
    > = {};

    for (const mun of municipiosGeres) {
      contagemPorMunicipio[mun.nome] = { total: 0, posConfirmacao: 0 };
    }

    const prefixo = '[★ PÓS-CONFIRMAÇÃO] ';
    let totalCancelamentos = 0;
    let totalPosConfirmacao = 0;

    for (const item of cancelados) {
      const munNome = item.usuario.municipio;
      if (!contagemPorMunicipio[munNome]) {
        contagemPorMunicipio[munNome] = { total: 0, posConfirmacao: 0 };
      }

      const temPrefixo = item.motivoCancelamento?.startsWith(prefixo) || false;
      const temAtendimentoConfirmado =
        item.atendimentos?.some(
          (a) => a.comentario === 'PRESENCA_CONFIRMADA' || a.realizado
        ) || false;
      const isPos = temPrefixo || temAtendimentoConfirmado;

      contagemPorMunicipio[munNome].total += 1;
      totalCancelamentos += 1;

      if (isPos) {
        contagemPorMunicipio[munNome].posConfirmacao += 1;
        totalPosConfirmacao += 1;
      }
    }

    let totalVagasMensaisGeres = 0;

    const rankingMunicipios = municipiosGeres.map((mun) => {
      const vagasMensaisRecebidas = especialidades.reduce(
        (acc, esp) => acc + calcularVagasMunicipio(mun.populacao, esp.vagasMensais),
        0
      );
      totalVagasMensaisGeres += vagasMensaisRecebidas;

      const stats = contagemPorMunicipio[mun.nome] || { total: 0, posConfirmacao: 0 };
      const taxaProporcionalPct =
        vagasMensaisRecebidas > 0
          ? Number(((stats.total / vagasMensaisRecebidas) * 100).toFixed(2))
          : 0;

      return {
        municipio: mun.nome,
        populacao: mun.populacao,
        vagasMensaisRecebidas,
        totalCancelamentos: stats.total,
        cancelamentosPosConfirmacao: stats.posConfirmacao,
        cancelamentosEmFila: stats.total - stats.posConfirmacao,
        taxaProporcionalPct,
      };
    });

    const taxaMediaGeresPct =
      totalVagasMensaisGeres > 0
        ? Number(((totalCancelamentos / totalVagasMensaisGeres) * 100).toFixed(2))
        : 0;

    return res.status(200).json({
      geres,
      sigla: siglaParam,
      totalCancelamentos,
      totalPosConfirmacao,
      totalVagasMensaisGeres,
      taxaMediaGeresPct,
      rankingMunicipios,
    });
  } catch (error) {
    console.error('Erro no analisarCancelamentos:', error);
    return res.status(500).json({ error: 'Erro interno ao analisar cancelamentos.' });
  }
};

export const listarHistoricoPaciente = async (req: Request, res: Response): Promise<any> => {
  try {
    const cpf = String(req.params.cpf || '').trim();
    if (!cpf) {
      return res.status(400).json({ error: 'CPF é obrigatório.' });
    }

    // Garante que eventuais agendamentos VEZ cuja data já passou sejam concluídos antes de listar o histórico
    const vezAtivos = await prisma.filaDeEspera.findMany({
      where: {
        usuario: { cpf },
        status: 'VEZ',
      },
      include: { atendimentos: true },
    });

    for (const item of vezAtivos) {
      const ult = item.atendimentos[item.atendimentos.length - 1] || null;
      if (ult && agendamentoJaPassou(ult.dataAgendada, ult.horaAgendada)) {
        await prisma.filaDeEspera.update({
          where: { id: item.id },
          data: { status: 'CONCLUIDO' },
        });
        if (ult.comentario === 'PRESENCA_CONFIRMADA' && !ult.realizado) {
          await prisma.atendimento.update({
            where: { id: ult.id },
            data: { realizado: true },
          });
        }
      }
    }

    const historico = await prisma.filaDeEspera.findMany({
      where: {
        usuario: { cpf },
        status: { in: ['CONCLUIDO', 'CANCELADO'] },
      },
      include: {
        especialidade: true,
        usuario: true,
        atendimentos: true,
      },
      orderBy: {
        dataEntrada: 'desc',
      },
    });

    const prefixo = '[★ PÓS-CONFIRMAÇÃO] ';

    const formatados = historico.map((item) => {
      const infoGeres = obterGeresPorMunicipio(item.usuario.municipio);
      const ult =
        item.atendimentos && item.atendimentos.length > 0
          ? item.atendimentos[item.atendimentos.length - 1]
          : null;

      const temPrefixo = item.motivoCancelamento?.startsWith(prefixo) || false;
      const temAtendimentoConfirmado = Boolean(
        ult && (ult.comentario === 'PRESENCA_CONFIRMADA' || ult.realizado)
      );
      const canceladoAposConfirmacao =
        item.status === 'CANCELADO' && (temPrefixo || temAtendimentoConfirmado);
      const motivoLimpo = temPrefixo
        ? item.motivoCancelamento!.slice(prefixo.length)
        : item.motivoCancelamento;

      const { local, medico } = extrairLocalEMedico(ult?.local, infoGeres);

      return {
        id: item.id,
        numeroRegistro: item.numeroRegistro,
        status: item.status,
        prioridade: item.prioridade,
        dataEntrada: item.dataEntrada,
        dataCancelamento: item.dataCancelamento,
        motivoCancelamento: motivoLimpo,
        canceladoAposConfirmacao,
        geres: infoGeres.geres,
        municipio: item.usuario.municipio,
        especialidade: {
          nome: item.especialidade.nome,
          sigla: item.especialidade.sigla,
        },
        atendimento: ult
          ? {
              id: ult.id,
              dataAgendada: ult.dataAgendada,
              horaAgendada: ult.horaAgendada,
              local,
              medico,
              realizado: Boolean(ult.realizado),
              presencaConfirmada: temAtendimentoConfirmado,
            }
          : null,
      };
    });

    formatados.sort((a, b) => {
      const tA =
        (a.dataCancelamento ? new Date(a.dataCancelamento).getTime() : 0) ||
        (a.atendimento ? parseDataHoraAgendamento(a.atendimento.dataAgendada, a.atendimento.horaAgendada) : 0) ||
        new Date(a.dataEntrada).getTime();
      const tB =
        (b.dataCancelamento ? new Date(b.dataCancelamento).getTime() : 0) ||
        (b.atendimento ? parseDataHoraAgendamento(b.atendimento.dataAgendada, b.atendimento.horaAgendada) : 0) ||
        new Date(b.dataEntrada).getTime();
      return tB - tA;
    });

    return res.status(200).json(formatados);
  } catch (error) {
    console.error('Erro no listarHistoricoPaciente:', error);
    return res.status(500).json({ error: 'Erro interno ao listar histórico do paciente.' });
  }
};

export const listarAgendamentosInstitucional = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const perfil = req.query.perfil ? String(req.query.perfil) : '';
    const municipio = req.query.municipio ? String(req.query.municipio) : '';
    const geresParam = req.query.geres ? String(req.query.geres) : '';
    const statusParam = req.query.status ? String(req.query.status).toUpperCase() : 'VEZ';
    const siglaParam = req.query.sigla ? String(req.query.sigla).toUpperCase() : 'TODAS';

    const geresAlvo =
      geresParam || (municipio ? obterGeresPorMunicipio(municipio).geres : 'II GERES');
    const nomesMunicipiosGeres = obterMunicipiosDaGeres(geresAlvo).map((m) => m.nome);

    const filtroUsuario =
      perfil === 'atendente_cidade' && municipio
        ? { municipio: { equals: municipio, mode: 'insensitive' as const } }
        : { municipio: { in: nomesMunicipiosGeres } };

    // Auto-conclui agendamentos VEZ vencidos no escopo antes de retornar
    const vezNoEscopo = await prisma.filaDeEspera.findMany({
      where: {
        status: 'VEZ',
        usuario: filtroUsuario,
        ...(siglaParam !== 'TODAS' ? { especialidade: { sigla: siglaParam } } : {}),
      },
      include: { atendimentos: true },
    });

    for (const item of vezNoEscopo) {
      const ult = item.atendimentos[item.atendimentos.length - 1] || null;
      if (ult && agendamentoJaPassou(ult.dataAgendada, ult.horaAgendada)) {
        await prisma.filaDeEspera.update({
          where: { id: item.id },
          data: { status: 'CONCLUIDO' },
        });
        if (ult.comentario === 'PRESENCA_CONFIRMADA' && !ult.realizado) {
          await prisma.atendimento.update({
            where: { id: ult.id },
            data: { realizado: true },
          });
        }
      }
    }

    const statusFiltro =
      statusParam === 'CONCLUIDO'
        ? ['CONCLUIDO' as const]
        : statusParam === 'TODOS'
        ? ['VEZ' as const, 'CONCLUIDO' as const]
        : ['VEZ' as const];

    const registros = await prisma.filaDeEspera.findMany({
      where: {
        status: { in: statusFiltro },
        usuario: filtroUsuario,
        ...(siglaParam !== 'TODAS' ? { especialidade: { sigla: siglaParam } } : {}),
      },
      include: {
        usuario: {
          select: {
            id: true,
            nome: true,
            cpf: true,
            municipio: true,
          },
        },
        especialidade: {
          select: {
            id: true,
            nome: true,
            sigla: true,
          },
        },
        atendimentos: true,
      },
      orderBy: {
        numeroRegistro: 'desc',
      },
      take: statusParam === 'CONCLUIDO' ? 200 : 500,
    });

    const formatados = registros.map((item) => {
      const infoGeres = obterGeresPorMunicipio(item.usuario.municipio);
      const ult =
        item.atendimentos && item.atendimentos.length > 0
          ? item.atendimentos[item.atendimentos.length - 1]
          : null;

      const { local, medico } = extrairLocalEMedico(ult?.local, infoGeres);
      const presencaConfirmada = Boolean(
        ult && (ult.comentario === 'PRESENCA_CONFIRMADA' || ult.realizado)
      );

      return {
        id: item.id,
        numeroRegistro: item.numeroRegistro,
        status: item.status,
        prioridade: item.prioridade,
        dataEntrada: item.dataEntrada,
        usuario: item.usuario,
        especialidade: item.especialidade,
        geres: infoGeres.geres,
        presencaConfirmada,
        atendimento: ult
          ? {
              id: ult.id,
              dataAgendada: ult.dataAgendada,
              horaAgendada: ult.horaAgendada,
              local,
              medico,
              realizado: Boolean(ult.realizado),
              presencaConfirmada,
            }
          : null,
      };
    });

    formatados.sort((a, b) => {
      const tA = a.atendimento
        ? parseDataHoraAgendamento(a.atendimento.dataAgendada, a.atendimento.horaAgendada)
        : 0;
      const tB = b.atendimento
        ? parseDataHoraAgendamento(b.atendimento.dataAgendada, b.atendimento.horaAgendada)
        : 0;
      // Para VEZ (futuros), mostra os mais próximos primeiro; para CONCLUIDO, os mais recentes primeiro
      if (statusParam === 'VEZ') {
        return tA - tB;
      }
      return tB - tA;
    });

    return res.status(200).json(formatados);
  } catch (error) {
    console.error('Erro no listarAgendamentosInstitucional:', error);
    return res.status(500).json({ error: 'Erro interno ao listar agendamentos.' });
  }
};

export const listarMunicipiosDaGeresEndpoint = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const geres = req.query.geres ? String(req.query.geres) : 'II GERES';
    const municipios = obterMunicipiosDaGeres(geres).map((m) => ({
      nome: m.nome,
      codigo: m.codigo,
      populacao: m.populacao,
    }));
    return res.status(200).json(municipios);
  } catch (error) {
    console.error('Erro no listarMunicipiosDaGeresEndpoint:', error);
    return res.status(500).json({ error: 'Erro interno ao listar municípios.' });
  }
};


