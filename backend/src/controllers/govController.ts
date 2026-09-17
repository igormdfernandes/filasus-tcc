import { Request, Response } from 'express';

export const receberEncaminhamento = (req: Request, res: Response) => {
  const { cpf, nome, idade, siglaEspecialidade, urgencia } = req.body;

  // Validação simples para garantir que todos os campos foram enviados
  if (!cpf || !nome || !idade || !siglaEspecialidade || typeof urgencia !== 'boolean') {
    return res.status(400).json({ 
      error: 'Campos obrigatórios ausentes ou inválidos.' 
    });
  }

  // Retorno da Mock API
  return res.status(201).json({
    message: 'Encaminhamento recebido com sucesso',
    protocolo: '12345'
  });
};
