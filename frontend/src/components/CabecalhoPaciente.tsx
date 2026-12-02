import { useNavigate } from 'react-router-dom';

interface CabecalhoPacienteProps {
  ativo: 'dashboard' | 'perfil' | 'faq' | 'contato';
}

export function CabecalhoPaciente({ ativo }: CabecalhoPacienteProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

  const links: Array<{ id: CabecalhoPacienteProps['ativo']; label: string; rota: string }> = [
    { id: 'dashboard', label: 'Minhas Solicitações', rota: '/dashboard' },
    { id: 'perfil', label: 'Dados Cadastrais', rota: '/perfil' },
    { id: 'faq', label: 'Perguntas Frequentes', rota: '/faq' },
    { id: 'contato', label: 'Canais de Atendimento', rota: '/contato' },
  ];

  return (
    <div className="w-full sticky top-0 z-30">
      {/* Faixa Superior Institucional — Azul Marinho (estilo pe.gov.br) */}
      <div className="bg-[#0B2D63] text-white text-[0.82rem] px-6 md:px-10 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-semibold tracking-wide">
            GOVERNO DE PERNAMBUCO <span className="text-[#8AB4F8] mx-1.5">|</span> Secretaria Estadual de Saúde (SES/PE)
          </div>
          <div className="flex items-center gap-4 text-[#DBEAFE]">
            <span>Ouvidoria SUS: 136</span>
            <span className="text-[#60A5FA]">|</span>
            <span>Portal do Cidadão</span>
          </div>
        </div>
      </div>

      {/* Barra Principal de Navegação — Fundo Branco (estilo pe.gov.br) */}
      <header className="bg-white border-b border-[#CBD5E1] px-6 md:px-10 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="border-l-4 border-l-[#5AA828] pl-3">
              <div className="font-bold text-[1.25rem] leading-tight text-[#0B2D63]">
                FilaSUS <span className="text-[#1E6FD9]">PE</span>
              </div>
              <div className="text-[0.76rem] text-[#4B5563]">
                Sistema Estadual de Regulação
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-[0.95rem]">
            {links.map((item) => {
              const isAtivo = ativo === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.rota)}
                  className={`pb-1 transition-colors cursor-pointer ${
                    isAtivo
                      ? 'text-[#1351B4] font-bold border-b-2 border-[#5AA828]'
                      : 'text-[#374151] hover:text-[#1351B4] font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div>
            <button
              onClick={handleLogout}
              className="bg-[#1351B4] hover:bg-[#0C326F] text-white font-semibold text-[0.88rem] px-5 py-2 rounded-full transition-colors cursor-pointer"
            >
              Encerrar sessão
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
