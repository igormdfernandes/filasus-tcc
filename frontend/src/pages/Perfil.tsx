import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CabecalhoPaciente } from '../components/CabecalhoPaciente';

export function Perfil() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<any | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('@FilaSUS:user');
    if (!userStr) {
      navigate('/');
      return;
    }
    setUsuario(JSON.parse(userStr));
  }, [navigate]);

  const formatarCpf = (cpf?: string) => {
    if (!cpf) return '-';
    const limpo = cpf.replace(/\D/g, '');
    if (limpo.length !== 11) return cpf;
    return limpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatarData = (dataIso?: string) => {
    if (!dataIso) return '-';
    const data = new Date(dataIso);
    if (isNaN(data.getTime())) return '-';
    return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  };

  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      <CabecalhoPaciente ativo="perfil" />

      <main className="flex-1 w-full px-6 md:px-10 py-8">
        <div className="border-b border-[#CBD5E1] pb-4 mb-6">
          <h1 className="text-[1.55rem] font-bold text-[#0B2D63]">
            Dados Cadastrais do Usuário
          </h1>
          <p className="text-[#4B5563] text-[0.98rem] mt-1">
            Informações vinculadas ao Cadastro Nacional de Usuários do SUS.
          </p>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded divide-y divide-[#E2E8F0] text-[0.98rem] mb-5">
          <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
            <span className="text-[#4B5563] font-medium">Situação cadastral</span>
            <span className="font-semibold text-[#1E6B34]">Regular / Ativo</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
            <span className="text-[#4B5563] font-medium">Nome completo</span>
            <span className="font-semibold text-[#1F2937]">{usuario?.nome || '-'}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
            <span className="text-[#4B5563] font-medium">CPF</span>
            <span className="font-semibold text-[#1F2937]">{formatarCpf(usuario?.cpf)}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
            <span className="text-[#4B5563] font-medium">Data de nascimento</span>
            <span className="font-semibold text-[#1F2937]">
              {formatarData(usuario?.dataNascimento)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
            <span className="text-[#4B5563] font-medium">Município de residência</span>
            <span className="font-semibold text-[#1F2937]">
              {usuario?.municipio || 'Lagoa do Itaenga'} — PE
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
            <span className="text-[#4B5563] font-medium">Correio eletrônico</span>
            <span className="font-semibold text-[#1F2937]">{usuario?.email || '-'}</span>
          </div>
        </div>

        <p className="text-[0.92rem] text-[#4B5563] leading-relaxed">
          <strong>Orientação para atualização cadastral:</strong> A retificação de endereço, município de domicílio ou dados de identificação deve ser realizada presencialmente na Unidade Básica de Saúde (UBS) de referência do cidadão, mediante apresentação de documento oficial com foto, CPF, Cartão Nacional de Saúde (Cartão SUS) e comprovante de residência atualizado.
        </p>
      </main>
    </div>
  );
}
