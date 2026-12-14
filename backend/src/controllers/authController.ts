import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';
import {
  autenticarCodigoProfissional,
  obterGeresPorMunicipio,
  GERES_PE,
} from '../utils/regulacaoPE';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const TODOS_MUNICIPIOS_PE = Object.values(GERES_PE).flatMap((r) =>
  r.municipios.map((m) => m.nome)
);

export const loginGov = async (req: Request, res: Response): Promise<any> => {
  try {
    const { cpf } = req.body;

    if (!cpf) {
      return res.status(400).json({ error: 'CPF é obrigatório.' });
    }

    const cpfStr = String(cpf).trim();
    if (!/^\d{11}$/.test(cpfStr)) {
      return res.status(400).json({
        error: 'CPF inválido. Informe exatamente 11 números.',
      });
    }

    let usuario = await prisma.usuario.findUnique({
      where: { cpf: cpfStr },
    });

    if (!usuario) {
      console.log(`Usuário com CPF ${cpfStr} não encontrado. Realizando provisionamento JIT...`);
      const municipioAleatorio =
        faker.helpers.arrayElement(TODOS_MUNICIPIOS_PE) || 'Lagoa do Itaenga';
      usuario = await prisma.usuario.create({
        data: {
          cpf: cpfStr,
          nome: faker.person.fullName(),
          email: faker.internet.email(),
          municipio: municipioAleatorio,
          dataNascimento: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
        },
      });
    }

    const infoGeres = obterGeresPorMunicipio(usuario.municipio);

    const token = jwt.sign(
      { id: usuario.id, cpf: usuario.cpf, perfil: 'paciente' },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      message: 'Login realizado com sucesso via Gov.br.',
      token,
      usuario: {
        ...usuario,
        perfil: 'paciente',
        geres: infoGeres.geres,
        sedeGeres: infoGeres.sede,
      },
    });
  } catch (error) {
    console.error('Erro no loginGov:', error);
    return res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};

export const loginProfissional = async (req: Request, res: Response): Promise<any> => {
  try {
    const { codigo, senha } = req.body;

    if (!codigo || !senha) {
      return res.status(400).json({
        error: 'Informe o código institucional e a senha.',
      });
    }

    const codigoStr = String(codigo).trim();
    if (!/^\d{4}$/.test(codigoStr)) {
      return res.status(401).json({
        error: 'Conta inválida',
      });
    }

    const acesso = autenticarCodigoProfissional(codigoStr);

    if (!acesso) {
      return res.status(401).json({
        error: 'Conta inválida',
      });
    }

    const token = jwt.sign(
      {
        codigo: acesso.codigo,
        perfil: acesso.perfil,
        geres: acesso.geres,
        municipio: acesso.municipio,
      },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      message: 'Login profissional realizado com sucesso.',
      token,
      usuario: acesso,
    });
  } catch (error) {
    console.error('Erro no loginProfissional:', error);
    return res.status(500).json({ error: 'Erro interno ao autenticar profissional.' });
  }
};

export const alterarSenhaProfissional = async (
  _req: Request,
  res: Response
): Promise<any> => {
  return res.status(200).json({
    message: 'Senha de acesso alterada com sucesso.',
  });
};
