import { useNavigate } from 'react-router-dom';

export function Contato() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col md:flex-row">
      {/* Menu Lateral Formal */}
      <aside className="w-full md:w-[256px] bg-primary-dark text-white flex flex-col p-6 md:h-screen md:sticky md:top-0 shrink-0">
        <div className="border-b border-white/15 pb-4 mb-5">
          <div className="font-bold text-[1.3rem] tracking-tight">FilaSUS PE</div>
          <div className="text-[#B8D4D0] text-[0.85rem] mt-0.5">Portal do Cidadão</div>
        </div>

        <nav className="flex md:flex-col gap-1.5 text-[0.95rem]">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-3.5 py-2.5 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Minhas Solicitações
          </button>
          <button
            onClick={() => navigate('/perfil')}
            className="px-3.5 py-2.5 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Dados Cadastrais
          </button>
          <button
            onClick={() => navigate('/faq')}
            className="px-3.5 py-2.5 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Perguntas Frequentes
          </button>
          <button
            onClick={() => navigate('/contato')}
            className="px-3.5 py-2.5 rounded bg-white/15 text-white font-semibold text-left cursor-pointer"
          >
            Canais de Atendimento
          </button>
        </nav>

        <div className="mt-5 md:mt-auto pt-4 border-t border-white/15">
          <button
            onClick={handleLogout}
            className="px-3.5 py-2 text-[0.92rem] text-[#D0E4E1] hover:text-white hover:bg-white/10 rounded w-full text-left transition-colors cursor-pointer"
          >
            Encerrar sessão
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal em largura total */}
      <main className="flex-1 w-full p-6 md:px-10 md:py-9">
        <header className="border-b border-border pb-4 mb-6">
          <h1 className="text-[1.6rem] font-bold text-ink">
            Canais de Atendimento e Ouvidoria
          </h1>
          <p className="text-ink-soft text-[0.98rem] mt-1">
            Meios institucionais para esclarecimento de dúvidas e suporte sobre encaminhamentos regulados.
          </p>
        </header>

        <div className="bg-surface border border-border rounded-md divide-y divide-border text-[0.98rem]">
          <div className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-ink">Correio Eletrônico (Suporte Estadual)</div>
              <div className="text-ink-soft text-[0.92rem] mt-0.5">
                Atendimento institucional para dúvidas sobre cadastro e regulação.
              </div>
            </div>
            <a
              href="mailto:suporte@filasus.pe.gov.br"
              className="text-primary hover:underline font-semibold text-[0.96rem] shrink-0"
            >
              suporte@filasus.pe.gov.br
            </a>
          </div>

          <div className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-ink">Atendimento Telefônico (Ouvidoria / Central)</div>
              <div className="text-ink-soft text-[0.92rem] mt-0.5">
                Ouvidoria Geral do SUS (136) ou Central Regional de Regulação.
              </div>
            </div>
            <span className="font-semibold text-ink text-[0.96rem] shrink-0">
              136 ou (81) 3333-4444
            </span>
          </div>

          <div className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-ink">Canal de Apoio via WhatsApp</div>
              <div className="text-ink-soft text-[0.92rem] mt-0.5">
                Suporte informativo de segunda a sexta-feira, das 7h às 17h (não utilizado para envio de convocações).
              </div>
            </div>
            <a
              href="https://wa.me/5581999990000"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-semibold text-[0.96rem] shrink-0"
            >
              (81) 99999-0000
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
