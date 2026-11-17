import React from 'react';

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

  const indicadorCor =
    tipo === 'sucesso'
      ? 'border-l-4 border-l-success'
      : tipo === 'erro'
      ? 'border-l-4 border-l-urgent'
      : 'border-l-4 border-l-primary';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-aviso-titulo"
      onClick={onFechar}
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-surface border border-border ${indicadorCor} rounded-md max-w-[440px] w-full p-5 shadow-md text-ink`}
      >
        <div className="flex items-start justify-between gap-4 mb-2">
          <h3
            id="modal-aviso-titulo"
            className="text-[1rem] font-semibold text-ink leading-snug"
          >
            {titulo}
          </h3>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar janela"
            className="text-ink-soft hover:text-ink text-[0.85rem] font-semibold px-2 py-0.5 rounded hover:bg-surface-sunken transition-colors cursor-pointer shrink-0"
          >
            X
          </button>
        </div>

        <p className="text-ink-soft text-[0.875rem] leading-relaxed whitespace-pre-line">
          {mensagem}
        </p>

        {detalhesLista && detalhesLista.length > 0 && (
          <div className="mt-3 bg-bg border border-border rounded p-2.5 max-h-[180px] overflow-y-auto text-[0.8rem] text-ink divide-y divide-border">
            {detalhesLista.map((linha, idx) => (
              <div key={idx} className="py-1 first:pt-0 last:pb-0">
                {linha}
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onFechar}
            className="bg-primary hover:bg-primary-dark text-white font-medium text-[0.85rem] px-4 py-1.5 rounded transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
