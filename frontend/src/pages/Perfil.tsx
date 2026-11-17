import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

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

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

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
    <div className="min-h-screen bg-bg flex flex-col md:flex-row">
      {/* Menu Lateral Formal */}
      <aside className="w-full md:w-[220px] bg-primary-dark text-white flex flex-col p-5 md:h-screen md:sticky md:top-0 shrink-0">
        <div className="border-b border-white/15 pb-3 mb-4">
          <div className="font-bold text-[1.1rem] tracking-tight">FilaSUS PE</div>
          <div className="text-[#B8D4D0] text-[0.75rem]">Portal do Cidadão</div>
        </div>

        <nav className="flex md:flex-col gap-1 text-[0.85rem]">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-3 py-2 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Minhas Solicitações
          </button>
          <button
            onClick={() => navigate('/perfil')}
            className="px-3 py-2 rounded bg-white/15 text-white font-semibold text-left cursor-pointer"
          >
            Dados Cadastrais
          </button>
          <button
            onClick={() => navigate('/faq')}
            className="px-3 py-2 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Perguntas Frequentes
          </button>
          <button
            onClick={() => navigate('/contato')}
            className="px-3 py-2 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Canais de Atendimento
          </button>
        </nav>

        <div className="mt-4 md:mt-auto pt-3 border-t border-white/15">
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-[0.82rem] text-[#D0E4E1] hover:text-white hover:bg-white/10 rounded w-full text-left transition-colors cursor-pointer"
          >
            Encerrar sessão
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-6 md:px-10 md:py-8 max-w-[820px]">
        <header className="border-b border-border pb-3 mb-5">
          <h1 className="text-[1.25rem] font-bold text-ink">
            Dados Cadastrais do Usuário
          </h1>
          <p className="text-ink-soft text-[0.84rem] mt-0.5">
            Informações vinculadas ao Cadastro Nacional de Usuários do SUS.
          </p>
        </header>

        <div className="bg-surface border border-border rounded-md divide-y divide-border text-[0.875rem] mb-4">
          <div className="flex flex-col sm:flex-row sm:justify-between py-2.5 px-4 gap-1">
            <span className="text-ink-soft font-medium">Situação cadastral</span>
            <span className="font-semibold text-success">Regular / Ativo</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-2.5 px-4 gap-1">
            <span className="text-ink-soft font-medium">Nome completo</span>
            <span className="font-semibold text-ink">{usuario?.nome || '-'}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-2.5 px-4 gap-1">
            <span className="text-ink-soft font-medium">CPF</span>
            <span className="font-semibold text-ink">{formatarCpf(usuario?.cpf)}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-2.5 px-4 gap-1">
            <span className="text-ink-soft font-medium">Data de nascimento</span>
            <span className="font-semibold text-ink">
              {formatarData(usuario?.dataNascimento)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-2.5 px-4 gap-1">
            <span className="text-ink-soft font-medium">Município de residência</span>
            <span className="font-semibold text-ink">
              {usuario?.municipio || 'Lagoa do Itaenga'} — PE
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-between py-2.5 px-4 gap-1">
            <span className="text-ink-soft font-medium">Correio eletrônico</span>
            <span className="font-semibold text-ink">{usuario?.email || '-'}</span>
          </div>
        </div>

        <p className="text-[0.8rem] text-ink-soft leading-relaxed">
          <strong>Orientação para atualização cadastral:</strong> A retificação de endereço, município de domicílio ou dados de identificação deve ser realizada presencialmente na Unidade Básica de Saúde (UBS) de referência do cidadão, mediante apresentação de documento oficial com foto, CPF, Cartão Nacional de Saúde (Cartão SUS) e comprovante de residência atualizado.
        </p>
      </main>
    </div>
  );
}
