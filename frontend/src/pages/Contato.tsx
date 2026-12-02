import { CabecalhoPaciente } from '../components/CabecalhoPaciente';

export function Contato() {
  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      <CabecalhoPaciente ativo="contato" />

      <main className="flex-1 w-full px-6 md:px-10 py-8">
        <div className="border-b border-[#CBD5E1] pb-4 mb-6">
          <h1 className="text-[1.55rem] font-bold text-[#0B2D63]">
            Canais de Atendimento e Ouvidoria
          </h1>
          <p className="text-[#4B5563] text-[0.98rem] mt-1">
            Meios institucionais para esclarecimento de dúvidas e suporte sobre encaminhamentos regulados.
          </p>
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded divide-y divide-[#E2E8F0] text-[0.98rem]">
          <div className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-[#0B2D63]">Correio Eletrônico (Suporte Estadual)</div>
              <div className="text-[#4B5563] text-[0.92rem] mt-0.5">
                Atendimento institucional para dúvidas sobre cadastro e regulação.
              </div>
            </div>
            <a
              href="mailto:suporte@filasus.pe.gov.br"
              className="text-[#0047AB] hover:text-[#002D72] underline decoration-[#0047AB] font-medium text-[0.96rem] shrink-0"
            >
              suporte@filasus.pe.gov.br
            </a>
          </div>

          <div className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-[#0B2D63]">Atendimento Telefônico (Ouvidoria / Central)</div>
              <div className="text-[#4B5563] text-[0.92rem] mt-0.5">
                Ouvidoria Geral do SUS (136) ou Central Regional de Regulação.
              </div>
            </div>
            <span className="font-semibold text-[#1F2937] text-[0.96rem] shrink-0">
              136 ou (81) 3333-4444
            </span>
          </div>

          <div className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-[#0B2D63]">Canal de Apoio via WhatsApp</div>
              <div className="text-[#4B5563] text-[0.92rem] mt-0.5">
                Suporte informativo de segunda a sexta-feira, das 7h às 17h (não utilizado para envio de convocações).
              </div>
            </div>
            <a
              href="https://wa.me/5581999990000"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0047AB] hover:text-[#002D72] underline decoration-[#0047AB] font-medium text-[0.96rem] shrink-0"
            >
              (81) 99999-0000
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
