import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';

const prisma = new PrismaClient();

// Função auxiliar para calcular a idade exata com base na data atual
const calcularIdade = (dataNascimento: Date): number => {
  const hoje = new Date();
  const nascimento = new Date(dataNascimento);
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mes = hoje.getMonth() - nascimento.getMonth();

  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return idade;
};

export const listarFila = async (req: Request, res: Response): Promise<any> => {
  try {
    const { sigla } = req.params;

    // Busca todos os pacientes aguardando naquela especialidade
    const fila = await prisma.filaDeEspera.findMany({
      where: {
        status: 'AGUARDANDO',
        especialidade: {
          sigla: sigla.toUpperCase()
        }
      },
      include: {
        usuario: {
          select: {
            id: true,
            nome: true,
            cpf: true,
            dataNascimento: true,
          }
        },
        especialidade: true
      }
    });

    if (!fila || fila.length === 0) {
      return res.status(200).json([]);
    }

    // Realiza a ordenação em memória conforme as regras do SUS
    const filaOrdenada = fila.sort((a, b) => {
      // 1º Regra: Urgência (true antes de false)
      const aUrgente = a.prioridade === 'URGENTE';
      const bUrgente = b.prioridade === 'URGENTE';
      
      if (aUrgente && !bUrgente) return -1;
      if (!aUrgente && bUrgente) return 1;

      // 2º Regra: Idoso >= 60 anos (true antes de false)
      const aIdoso = calcularIdade(a.usuario.dataNascimento) >= 60;
      const bIdoso = calcularIdade(b.usuario.dataNascimento) >= 60;

      if (aIdoso && !bIdoso) return -1;
      if (!aIdoso && bIdoso) return 1;

      // 3º Regra: Data de entrada (mais antigos antes dos mais recentes)
      return a.dataEntrada.getTime() - b.dataEntrada.getTime();
    });

    // Mapeamos para retornar a posição correta atualizada
    const respostaFormatada = filaOrdenada.map((item, index) => ({
      ...item,
      posicaoCalculada: index + 1 // A posição em tempo real do paciente
    }));

    return res.status(200).json(respostaFormatada);
  } catch (error) {
    console.error('Erro no listarFila:', error);
    return res.status(500).json({ error: 'Erro interno ao listar a fila.' });
  }
};

export const aprovarConsulta = async (req: Request, res: Response): Promise<any> => {
  try {
    const { sigla, cpf } = req.params;

    // Busca o registro do paciente aguardando naquela especialidade
    const filaRegistro = await prisma.filaDeEspera.findFirst({
      where: {
        status: 'AGUARDANDO',
        especialidade: {
          sigla: sigla.toUpperCase(),
        },
        usuario: {
          cpf: cpf,
        },
      },
      include: {
        usuario: true,
        especialidade: true,
      },
    });

    if (!filaRegistro) {
      return res.status(404).json({ error: 'Paciente não encontrado na fila de espera para esta especialidade.' });
    }

    // Atualiza o status na Fila para "VEZ" (Aprovado/Chegou a vez)
    await prisma.filaDeEspera.update({
      where: { id: filaRegistro.id },
      data: { status: 'VEZ' },
    });

    // Gera dados simulados do agendamento com Faker
    const dataFutura = faker.date.soon({ days: 15 });
    // Formata a data (DD/MM/YYYY)
    const dataAgendada = dataFutura.toLocaleDateString('pt-BR');
    
    // Gera um horário comercial (08:00 às 17:45)
    const horas = faker.number.int({ min: 8, max: 17 }).toString().padStart(2, '0');
    const minutos = faker.helpers.arrayElement(['00', '15', '30', '45']);
    const horaAgendada = `${horas}:${minutos}`;
    
    const medico = `Dr(a). ${faker.person.lastName()}`;
    const local = 'Posto de Saúde Central';

    // Salva o atendimento simulado no banco de dados para consultas futuras
    await prisma.atendimento.create({
      data: {
        dataAgendada,
        horaAgendada,
        local: `${local} - ${medico}`, // O schema só tem 'local', juntamos a sala/médico nele
        filaDeEsperaId: filaRegistro.id,
      }
    });

    return res.status(200).json({
      message: 'Consulta aprovada com sucesso!',
      agendamento: {
        paciente: filaRegistro.usuario.nome,
        especialidade: filaRegistro.especialidade.nome,
        dataAgendada,
        horaAgendada,
        local,
        medico
      }
    });

  } catch (error) {
    console.error('Erro no aprovarConsulta:', error);
    return res.status(500).json({ error: 'Erro interno ao aprovar a consulta.' });
  }
};

export const listarMinhasFilas = async (req: Request, res: Response): Promise<any> => {
  try {
    const { cpf } = req.params;

    // Busca apenas as especialidades que o paciente está aguardando
    const minhasFilas = await prisma.filaDeEspera.findMany({
      where: {
        usuario: { cpf },
        status: 'AGUARDANDO'
      },
      include: {
        especialidade: true,
      }
    });

    if (!minhasFilas || minhasFilas.length === 0) {
      return res.status(200).json([]);
    }

    const resultadoFinal = [];

    // Para cada especialidade, precisamos calcular a posição real do usuário
    for (const minhaFila of minhasFilas) {
      // Busca todos os pacientes (concorrentes) da mesma fila
      const filaCompleta = await prisma.filaDeEspera.findMany({
        where: {
          status: 'AGUARDANDO',
          especialidadeId: minhaFila.especialidadeId
        },
        include: {
          usuario: {
            select: { id: true, nome: true, cpf: true, dataNascimento: true }
          }
        }
      });

      // Ordena a fila usando a nossa mesmíssima lógica rigorosa do SUS
      const filaOrdenada = filaCompleta.sort((a, b) => {
        const aUrgente = a.prioridade === 'URGENTE';
        const bUrgente = b.prioridade === 'URGENTE';
        if (aUrgente && !bUrgente) return -1;
        if (!aUrgente && bUrgente) return 1;

        const aIdoso = calcularIdade(a.usuario.dataNascimento) >= 60;
        const bIdoso = calcularIdade(b.usuario.dataNascimento) >= 60;
        if (aIdoso && !bIdoso) return -1;
        if (!aIdoso && bIdoso) return 1;

        return a.dataEntrada.getTime() - b.dataEntrada.getTime();
      });

      // Encontra em qual "index" nosso usuário parou após a ordenação justa
      const myIndex = filaOrdenada.findIndex(item => item.id === minhaFila.id);
      
      resultadoFinal.push({
        id: minhaFila.id,
        especialidade: {
          nome: minhaFila.especialidade.nome,
          sigla: minhaFila.especialidade.sigla
        },
        posicaoCalculada: myIndex + 1, // +1 porque array começa do zero
        total: filaOrdenada.length,
        prioridade: minhaFila.prioridade,
        dataEntrada: minhaFila.dataEntrada
      });
    }

    return res.status(200).json(resultadoFinal);

  } catch (error) {
    console.error('Erro no listarMinhasFilas:', error);
    return res.status(500).json({ error: 'Erro interno ao listar minhas filas.' });
  }
};
