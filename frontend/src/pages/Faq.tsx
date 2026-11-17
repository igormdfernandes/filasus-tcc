import { useNavigate } from 'react-router-dom';

const PERGUNTAS_FAQ = [
  {
    pergunta: '1. Como é definida a ordem de atendimento na fila?',
    resposta:
      'O ordenamento obedece ao critério cronológico de solicitação dentro de cada classificação clínica e legal: Urgência Clínica, Prioridade Legal para Idosos (60 anos ou mais) e Fila Regular. Nos lotes mensais liberados pela Gerência Regional de Saúde (GERES), a distribuição observa a proporção de 34% para Urgência, 33% para Idosos e 33% para a Fila Regular. Havendo vagas remanescentes em qualquer faixa, o sistema efetua o remanejamento automático dentro do município e da região de saúde.',
  },
  {
    pergunta: '2. O prazo de espera apresentado é uma data fixa?',
    resposta:
      'Não. O prazo informado consiste em uma estimativa qualitativa baseada na sua posição atual e na cota mensal de vagas ofertada para a respectiva especialidade. A previsão pode sofrer alterações em razão da entrada de novos encaminhamentos classificados como urgência clínica ou da ampliação de vagas pela regulação.',
  },
  {
    pergunta: '3. Como serei informado quando a consulta for agendada?',
    resposta:
      'Quando a Central de Regulação aprovar o lote mensal contemplando a sua solicitação, o agendamento será exibido diretamente no topo da seção "Minhas Solicitações" no FilaSUS PE, contendo data, horário, profissional responsável e unidade de saúde de destino, ocasião em que deverá ser realizada a confirmação de presença.',
  },
  {
    pergunta: '4. É permitido aguardar atendimento em mais de uma especialidade?',
    resposta:
      'Sim. Cada guia de encaminhamento registrada pela Unidade Básica de Saúde gera um protocolo independente por especialidade médica, todos consultáveis simultaneamente neste portal.',
  },
  {
    pergunta: '5. Quais documentos são exigidos na data do atendimento?',
    resposta:
      'O paciente deve comparecer à unidade executante com antecedência mínima de 30 minutos, portando documento oficial de identificação com foto, CPF, Cartão Nacional de Saúde (Cartão SUS) e a guia original de encaminhamento médico.',
  },
];

export function Faq() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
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
            className="px-3 py-2 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
          >
            Dados Cadastrais
          </button>
          <button
            onClick={() => navigate('/faq')}
            className="px-3 py-2 rounded bg-white/15 text-white font-semibold text-left cursor-pointer"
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

      {/* Conteúdo Principal em texto corrido padronizado */}
      <main className="flex-1 p-6 md:px-10 md:py-8 max-w-[820px]">
        <header className="border-b border-border pb-3 mb-5">
          <h1 className="text-[1.25rem] font-bold text-ink">
            Perguntas Frequentes (FAQ)
          </h1>
          <p className="text-ink-soft text-[0.84rem] mt-0.5">
            Orientações normativas sobre o funcionamento da regulação ambulatorial do SUS em Pernambuco.
          </p>
        </header>

        <div className="divide-y divide-border">
          {PERGUNTAS_FAQ.map((item, idx) => (
            <div key={idx} className="py-4 first:pt-0">
              <h2 className="font-semibold text-[0.92rem] text-ink mb-1">
                {item.pergunta}
              </h2>
              <p className="text-ink-soft text-[0.85rem] leading-relaxed">
                {item.resposta}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
