import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export function Login() {
  const [modo, setModo] = useState<'cidadao' | 'profissional'>('cidadao');
  const [cpf, setCpf] = useState('');
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLoginCidadao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpf) {
      setError('Informe o CPF para consulta.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { cpf });
      const { token, usuario } = response.data;

      localStorage.setItem('@FilaSUS:token', token);
      localStorage.setItem(
        '@FilaSUS:user',
        JSON.stringify({ ...usuario, perfil: 'paciente' })
      );

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Não foi possível autenticar o CPF informado.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginProfissional = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo || !senha) {
      setError('Informe o código institucional de 4 dígitos e a senha.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/profissional', { codigo, senha });
      const { token, usuario } = response.data;

      localStorage.setItem('@FilaSUS:token', token);
      localStorage.setItem('@FilaSUS:user', JSON.stringify(usuario));

      navigate('/atendente');
    } catch (err: any) {
      setError(
        err.response?.data?.error || 'Código institucional inválido.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-[420px] bg-surface border border-border rounded-md p-6 shadow-sm">
        <div className="border-b border-border pb-4 mb-5">
          <div className="text-[0.75rem] font-semibold uppercase tracking-wider text-primary">
            Secretaria Estadual de Saúde de Pernambuco
          </div>
          <h1 className="text-[1.35rem] font-bold text-ink mt-0.5">
            FilaSUS PE — Sistema de Regulação
          </h1>
          <p className="text-ink-soft text-[0.82rem] mt-1">
            Consulta pública de solicitações e gestão regional de vagas.
          </p>
        </div>

        {/* Alternância de Perfil em abas formais */}
        <div className="flex border-b border-border mb-5 text-[0.85rem]">
          <button
            type="button"
            onClick={() => {
              setModo('cidadao');
              setError('');
            }}
            className={`flex-1 py-2 font-semibold border-b-2 transition-colors cursor-pointer ${
              modo === 'cidadao'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            Acesso do Cidadão
          </button>
          <button
            type="button"
            onClick={() => {
              setModo('profissional');
              setError('');
            }}
            className={`flex-1 py-2 font-semibold border-b-2 transition-colors cursor-pointer ${
              modo === 'profissional'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-soft hover:text-ink'
            }`}
          >
            Acesso Institucional
          </button>
        </div>

        {error && (
          <div className="bg-urgent-soft border-l-4 border-l-urgent text-urgent px-3 py-2 text-[0.82rem] mb-4 font-medium">
            {error}
          </div>
        )}

        {modo === 'cidadao' ? (
          <form onSubmit={handleLoginCidadao}>
            <div className="mb-4">
              <label
                htmlFor="cpf"
                className="block font-semibold text-ink text-[0.82rem] mb-1"
              >
                CPF do Paciente
              </label>
              <input
                id="cpf"
                type="text"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
                placeholder="Somente números (11 dígitos)"
                className="w-full border border-border rounded px-3 py-2 bg-white text-ink text-[0.875rem] focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white font-semibold text-[0.875rem] py-2 rounded transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Consultando...' : 'Consultar Situação'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginProfissional}>
            <div className="mb-3">
              <label
                htmlFor="codigo"
                className="block font-semibold text-ink text-[0.82rem] mb-1"
              >
                Código da Unidade ou Regional (4 dígitos)
              </label>
              <input
                id="codigo"
                type="text"
                maxLength={4}
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ex.: 1039 ou 9002"
                className="w-full border border-border rounded px-3 py-2 bg-white text-ink text-[0.875rem] focus:outline-none focus:border-primary"
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="senha"
                className="block font-semibold text-ink text-[0.82rem] mb-1"
              >
                Senha de Acesso
              </label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Informe a senha institucional"
                className="w-full border border-border rounded px-3 py-2 bg-white text-ink text-[0.875rem] focus:outline-none focus:border-primary"
              />
            </div>

            <p className="text-[0.76rem] text-ink-soft mb-4 leading-relaxed">
              Códigos de homologação: 1039 (UBS Lagoa do Itaenga), 1023 (UBS Carpina), 1001 (UBS Recife), 9002 (Central II GERES) e 9001 (Central I GERES).
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-dark hover:bg-primary text-white font-semibold text-[0.875rem] py-2 rounded transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Autenticando...' : 'Entrar no Sistema'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
