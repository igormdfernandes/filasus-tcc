import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { fakerPT_BR as faker } from '@faker-js/faker';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const loginGov = async (req: Request, res: Response): Promise<any> => {
  try {
    const { cpf } = req.body;

    if (!cpf) {
      return res.status(400).json({ error: 'CPF é obrigatório.' });
    }

    // Buscar usuário pelo CPF
    let usuario = await prisma.usuario.findUnique({
      where: { cpf },
    });

    // Mágica JIT (Just-In-Time Provisioning): 
    // Cria usuário na hora se não existir (simulando que o Gov.br nos autenticou)
    if (!usuario) {
      console.log(`Usuário com CPF ${cpf} não encontrado. Realizando provisionamento JIT...`);
      usuario = await prisma.usuario.create({
        data: {
          cpf,
          nome: faker.person.fullName(),
          email: faker.internet.email(),
          dataNascimento: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
        },
      });
    }

    // Gerar Token JWT
    const token = jwt.sign(
      { id: usuario.id, cpf: usuario.cpf },
      JWT_SECRET,
      { expiresIn: '1d' } // O token expira em 1 dia
    );

    return res.status(200).json({
      message: 'Login realizado com sucesso via Gov.br.',
      token,
      usuario, // Enviando os dados do usuário, agora sem precisar ocultar senha!
    });
  } catch (error) {
    console.error('Erro no loginGov:', error);
    return res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};
