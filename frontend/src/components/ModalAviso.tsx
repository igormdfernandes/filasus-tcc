export interface ModalAvisoProps {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  detalhesLista?: string[];
  tipo?: 'sucesso' | 'erro' | 'info';
  onFechar: () => void;
}

export function ModalAviso({
  aberto,
  titulo,
  mensagem,
  detalhesLista,
  tipo = 'info',
  onFechar,
}: ModalAvisoProps) {
  if (!aberto) return null;

  const barraTopo =
    tipo === 'sucesso'
      ? 'border-t-4 border-t-[#1E6B34]'
      : tipo === 'erro'
      ? 'border-t-4 border-t-[#B91C1C]'
      : 'border-t-4 border-t-[#1351B4]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-aviso-titulo"
      onClick={onFechar}
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-white border border-[#CBD5E1] ${barraTopo} rounded max-w-[460px] w-full p-5 shadow-lg text-[#1F2937]`}
      >
        <div className="flex items-start justify-between gap-4 mb-2 border-b border-[#E2E8F0] pb-2">
          <h3
            id="modal-aviso-titulo"
            className="text-[1.05rem] font-bold text-[#0B2D63] leading-snug"
          >
            {titulo}
          </h3>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar janela"
            className="text-[#4B5563] hover:text-[#0B2D63] text-[0.9rem] font-bold px-2 py-0.5 border border-[#CBD5E1] rounded bg-[#F8FAFC] hover:bg-[#EBF1F8] transition-colors cursor-pointer shrink-0"
          >
            X
          </button>
        </div>

        <p className="text-[#374151] text-[0.92rem] leading-relaxed whitespace-pre-line mt-2">
          {mensagem}
        </p>

        {detalhesLista && detalhesLista.length > 0 && (
          <div className="mt-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded p-3 max-h-[190px] overflow-y-auto text-[0.84rem] text-[#1F2937] divide-y divide-[#E2E8F0]">
            {detalhesLista.map((linha, idx) => (
              <div key={idx} className="py-1.5 first:pt-0 last:pb-0">
                {linha}
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onFechar}
            className="bg-[#1351B4] hover:bg-[#0C326F] text-white font-semibold text-[0.88rem] px-5 py-1.5 rounded transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
