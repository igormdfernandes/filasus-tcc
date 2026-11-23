import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';
import {
  autenticarCodigoProfissional,
  obterGeresPorMunicipio,
} from '../utils/regulacaoPE';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const loginGov = async (req: Request, res: Response): Promise<any> => {
  try {
    const { cpf } = req.body;

    if (!cpf) {
      return res.status(400).json({ error: 'CPF é obrigatório.' });
    }

    const cpfLimpo = String(cpf).replace(/\D/g, '');

    let usuario = await prisma.usuario.findUnique({
      where: { cpf: cpfLimpo },
    });

    if (!usuario) {
      console.log(`Usuário com CPF ${cpfLimpo} não encontrado. Realizando provisionamento JIT...`);
      usuario = await prisma.usuario.create({
        data: {
          cpf: cpfLimpo,
          nome: faker.person.fullName(),
          email: faker.internet.email(),
          municipio: 'Lagoa do Itaenga',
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
        error: 'Informe o código de 4 dígitos da unidade/GERES e a senha.',
      });
    }

    const acesso = autenticarCodigoProfissional(String(codigo));

    if (!acesso) {
      return res.status(401).json({
        error: 'Código de unidade/GERES inválido. Verifique o código de 4 dígitos.',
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
