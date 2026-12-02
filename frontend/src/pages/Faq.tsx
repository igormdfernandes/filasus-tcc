import { CabecalhoPaciente } from '../components/CabecalhoPaciente';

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
  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      <CabecalhoPaciente ativo="faq" />

      <main className="flex-1 w-full px-6 md:px-10 py-8">
        <div className="border-b border-[#CBD5E1] pb-4 mb-6">
          <h1 className="text-[1.55rem] font-bold text-[#0B2D63]">
            Perguntas Frequentes (FAQ)
          </h1>
          <p className="text-[#4B5563] text-[0.98rem] mt-1">
            Orientações normativas sobre o funcionamento da regulação ambulatorial do SUS em Pernambuco.
          </p>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded px-6 py-2 divide-y divide-[#E2E8F0]">
          {PERGUNTAS_FAQ.map((item, idx) => (
            <div key={idx} className="py-5">
              <h2 className="font-bold text-[1.05rem] text-[#0B2D63] mb-1.5">
                {item.pergunta}
              </h2>
              <p className="text-[#374151] text-[0.96rem] leading-relaxed">
                {item.resposta}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
