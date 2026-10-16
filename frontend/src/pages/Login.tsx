import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export function Login() {
  const [cpf, setCpf] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpf) {
      setError('Por favor, informe seu CPF.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Faz a requisição POST (O JIT no backend criará o usuário se não existir)
      const response = await api.post('/auth/login', { cpf });
      const { token, usuario } = response.data;

      // Persiste os dados na sessão
      localStorage.setItem('@FilaSUS:token', token);
      localStorage.setItem('@FilaSUS:user', JSON.stringify(usuario));

      // Redireciona
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-5 font-body">
      <div className="bg-surface rounded-[24px] shadow-sm p-11 w-full max-w-[460px]">
        <div className="font-display italic font-semibold text-[2.3rem] text-primary tracking-tight mb-1">
          FilaSUS
        </div>
        <h2 className="font-display font-semibold text-ink text-2xl mb-1">
          Entrar na sua conta
        </h2>
        <p className="text-ink-soft mb-8 text-[1.02rem]">
          Consulte a posição das suas filas de atendimento.
        </p>

        {error && (
          <div className="bg-urgent-soft text-urgent p-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label htmlFor="cpf" className="block font-bold text-ink text-[0.92rem] mb-1.5">
              CPF (Apenas números)
            </label>
            <input
              id="cpf"
              type="text"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              placeholder="Ex: 11111111111"
              className="w-full border-[1.5px] border-border rounded-lg px-4 py-3 bg-[#FCFDFB] text-ink focus:outline-none focus:ring-[3px] focus:ring-[#7FB8B2] focus:border-transparent transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-[0.85em] rounded-lg transition-colors flex items-center justify-center mt-6 disabled:opacity-70"
          >
            {loading ? 'Entrando...' : 'Entrar com Gov.br'}
          </button>
        </form>
      </div>
    </div>
  );
}
