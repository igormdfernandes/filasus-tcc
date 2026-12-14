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
    const cpfTrim = cpf.trim();
    if (!cpfTrim) {
      setError('Informe o CPF para consulta.');
      return;
    }

    if (!/^\d{11}$/.test(cpfTrim)) {
      setError('CPF inválido. Informe exatamente 11 números.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { cpf: cpfTrim });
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
    const codigoTrim = codigo.trim();
    if (!codigoTrim || !senha) {
      setError('Informe o código institucional e a senha.');
      return;
    }

    if (!/^\d{4}$/.test(codigoTrim)) {
      setError('Conta inválida');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/profissional', { codigo: codigoTrim, senha });
      const { token, usuario } = response.data;

      localStorage.setItem('@FilaSUS:token', token);
      localStorage.setItem('@FilaSUS:user', JSON.stringify(usuario));

      navigate('/atendente');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Conta inválida');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      {/* Faixa Superior Institucional pe.gov.br */}
      <div className="bg-[#0B2D63] text-white text-[0.82rem] px-6 md:px-10 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-semibold tracking-wide">
            GOVERNO DE PERNAMBUCO <span className="text-[#8AB4F8] mx-1.5">|</span> Secretaria Estadual de Saúde (SES/PE)
          </div>
          <div className="text-[#DBEAFE]">Ouvidoria SUS: 136</div>
        </div>
      </div>

      {/* Cabeçalho Branco Institucional */}
      <div className="bg-white border-b border-[#CBD5E1] px-6 md:px-10 py-3.5">
        <div className="border-l-4 border-l-[#5AA828] pl-3">
          <div className="font-bold text-[1.25rem] leading-tight text-[#0B2D63]">
            FilaSUS <span className="text-[#1E6FD9]">PE</span>
          </div>
          <div className="text-[0.78rem] text-[#4B5563]">
            Portal de Transparência e Regulação Ambulatorial
          </div>
        </div>
      </div>

      {/* Área Central de Autenticação */}
      <main className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-[460px] bg-white border border-[#CBD5E1] rounded p-7 shadow-sm">
          <div className="border-b border-[#E2E8F0] pb-4 mb-5">
            <h1 className="text-[1.35rem] font-bold text-[#0B2D63]">
              Acesso ao Sistema
            </h1>
            <p className="text-[#4B5563] text-[0.88rem] mt-1">
              Selecione o perfil para consultar filas ou operar a regulação regional.
            </p>
          </div>

          {/* Abas de Perfil */}
          <div className="flex border-b border-[#CBD5E1] mb-5 text-[0.92rem]">
            <button
              type="button"
              onClick={() => {
                setModo('cidadao');
                setError('');
              }}
              className={`flex-1 py-2.5 font-semibold border-b-2 transition-colors cursor-pointer ${
                modo === 'cidadao'
                  ? 'border-[#1351B4] text-[#1351B4]'
                  : 'border-transparent text-[#4B5563] hover:text-[#0B2D63]'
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
              className={`flex-1 py-2.5 font-semibold border-b-2 transition-colors cursor-pointer ${
                modo === 'profissional'
                  ? 'border-[#1351B4] text-[#1351B4]'
                  : 'border-transparent text-[#4B5563] hover:text-[#0B2D63]'
              }`}
            >
              Acesso Institucional
            </button>
          </div>

          {error && (
            <p className="text-[#B91C1C] border-l-4 border-l-[#B91C1C] pl-3 py-1 text-[0.88rem] mb-4 font-semibold">
              {error}
            </p>
          )}

          {modo === 'cidadao' ? (
            <form onSubmit={handleLoginCidadao}>
              <div className="mb-5">
                <label
                  htmlFor="cpf"
                  className="block font-semibold text-[#1F2937] text-[0.9rem] mb-1.5"
                >
                  CPF do Paciente
                </label>
                <input
                  id="cpf"
                  type="text"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="Somente números"
                  className="w-full border border-[#94A3B8] rounded px-3.5 py-2.5 bg-white text-[#1F2937] text-[0.95rem] focus:outline-none focus:border-[#1E6FD9]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1351B4] hover:bg-[#0C326F] text-white font-semibold text-[0.95rem] py-2.5 rounded-full transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Consultando...' : 'Entrar com gov.br / CPF'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginProfissional}>
              <div className="mb-4">
                <label
                  htmlFor="codigo"
                  className="block font-semibold text-[#1F2937] text-[0.9rem] mb-1.5"
                >
                  Código da Unidade ou Regional
                </label>
                <input
                  id="codigo"
                  type="text"
                  maxLength={4}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-full border border-[#94A3B8] rounded px-3.5 py-2.5 bg-white text-[#1F2937] text-[0.95rem] focus:outline-none focus:border-[#1E6FD9]"
                />
              </div>

              <div className="mb-5">
                <label
                  htmlFor="senha"
                  className="block font-semibold text-[#1F2937] text-[0.9rem] mb-1.5"
                >
                  Senha de Acesso
                </label>
                <input
                  id="senha"
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full border border-[#94A3B8] rounded px-3.5 py-2.5 bg-white text-[#1F2937] text-[0.95rem] focus:outline-none focus:border-[#1E6FD9]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1E6FD9] hover:bg-[#1351B4] text-white font-semibold text-[0.95rem] py-2.5 rounded transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Autenticando...' : 'Acessar Painel Institucional'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
