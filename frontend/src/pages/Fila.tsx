import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { ModalAviso } from '../components/ModalAviso';
import { CabecalhoPaciente } from '../components/CabecalhoPaciente';

export function Fila() {
  const { sigla } = useParams<{ sigla: string }>();
  const navigate = useNavigate();
  const [meuRegistro, setMeuRegistro] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [usuarioLogado, setUsuarioLogado] = useState<any | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [motivoCancelamento, setMotivoCancelamento] = useState('');
  const [erroMotivo, setErroMotivo] = useState('');
  const [cancelando, setCancelando] = useState(false);
  const [avisoSucesso, setAvisoSucesso] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('@FilaSUS:user');
    if (!userStr) {
      navigate('/');
      return;
    }
    const user = JSON.parse(userStr);
    setUsuarioLogado(user);

    const fetchMinhaSolicitacao = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/fila/paciente/${user.cpf}`);
        const lista = response.data || [];
        const encontrado = lista.find(
          (item: any) =>
            item.status === 'AGUARDANDO' &&
            item.especialidade?.sigla?.toUpperCase() === sigla?.toUpperCase()
        );
        setMeuRegistro(encontrado || null);
      } catch (error) {
        console.error('Erro ao carregar os dados da solicitação:', error);
      } finally {
        setLoading(false);
      }
    };

    if (sigla) {
      fetchMinhaSolicitacao();
    }
  }, [sigla, navigate]);

  const nomeEspecialidade =
    meuRegistro?.especialidade?.nome || sigla?.toUpperCase() || 'Especialidade';

  const handleConfirmarCancelamento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meuRegistro) return;

    const motivoLimpo = motivoCancelamento.trim();
    if (!motivoLimpo) {
      setErroMotivo('Informe o motivo do cancelamento.');
      return;
    }

    try {
      setCancelando(true);
      setErroMotivo('');
      await api.post(`/fila/${meuRegistro.id}/cancelar`, {
        motivo: motivoLimpo,
      });
      setCancelando(false);
      setModalAberto(false);
      setAvisoSucesso(true);
    } catch (error: any) {
      console.error('Erro ao cancelar solicitação:', error);
      setCancelando(false);
      const msg =
        error.response?.data?.error || 'Não foi possível cancelar a solicitação.';
      setErroMotivo(msg);
    }
  };

  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      <CabecalhoPaciente ativo="dashboard" />

      <main className="flex-1 w-full px-6 md:px-10 py-8">
        <div className="mb-4">
          <a
            href="#/dashboard"
            onClick={(e) => {
              e.preventDefault();
              navigate('/dashboard');
            }}
            className="text-[#0047AB] hover:text-[#002D72] underline decoration-[#0047AB] font-medium text-[0.94rem] cursor-pointer"
          >
            Voltar para Minhas Solicitações
          </a>
        </div>

        <div className="border-b border-[#CBD5E1] pb-4 mb-6">
          <h1 className="text-[1.55rem] font-bold text-[#0B2D63]">
            Detalhamento da Solicitação — {nomeEspecialidade} ({sigla?.toUpperCase()})
          </h1>
          <p className="text-[#4B5563] text-[0.98rem] mt-1">
            Consulta individual de posicionamento na fila regional de regulação.
          </p>
        </div>

        {loading ? (
          <p className="text-[#4B5563] text-[0.98rem] py-5">
            Carregando dados da solicitação...
          </p>
        ) : meuRegistro ? (
          <div>
            <div className="bg-white border border-[#CBD5E1] rounded divide-y divide-[#E2E8F0] text-[0.98rem] mb-6">
              {meuRegistro.numeroRegistro && (
                <div className="flex justify-between py-3.5 px-5">
                  <span className="text-[#4B5563] font-medium">Número do registro</span>
                  <span className="font-bold text-[#0B2D63]">
                    {meuRegistro.numeroRegistro}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-[#4B5563] font-medium">Especialidade solicitada</span>
                <span className="font-semibold text-[#1F2937]">
                  {nomeEspecialidade} ({sigla?.toUpperCase()})
                </span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-[#4B5563] font-medium">Situação atual</span>
                <span className="font-semibold text-[#1351B4]">Aguardando regulação</span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-[#4B5563] font-medium">Posição na fila regional</span>
                <span className="font-semibold text-[#1F2937]">
                  {meuRegistro.posicaoCalculada}ª posição (de {meuRegistro.total} solicitações ativas na regional)
                </span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-[#4B5563] font-medium">Previsão estimada</span>
                <span className="font-semibold text-[#1F2937]">{meuRegistro.textoPrevisao}</span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-[#4B5563] font-medium">Classificação de prioridade</span>
                <span className="font-semibold text-[#1F2937]">
                  {meuRegistro.prioridade === 'URGENTE'
                    ? 'Urgência clínica'
                    : meuRegistro.prioridade === 'IDOSO'
                    ? 'Prioridade legal — Idoso (60+)'
                    : 'Fila regular'}
                </span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-[#4B5563] font-medium">Município de origem</span>
                <span className="font-semibold text-[#1F2937]">
                  {meuRegistro.municipio || usuarioLogado?.municipio}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-4 border-t border-[#CBD5E1]">
              <p className="text-[#4B5563] text-[0.92rem] leading-relaxed flex-1">
                <strong>Nota de Privacidade (Lei nº 13.709/2018 — LGPD):</strong> A listagem nominal dos demais pacientes é restrita aos profissionais de regulação. Caso não necessite mais deste atendimento, solicite o cancelamento ao lado.
              </p>

              <button
                onClick={() => {
                  setMotivoCancelamento('');
                  setErroMotivo('');
                  setModalAberto(true);
                }}
                className="border border-[#B91C1C] text-[#B91C1C] hover:bg-[#FEF2F2] font-semibold text-[0.92rem] px-5 py-2.5 rounded transition-colors shrink-0 self-start sm:self-center cursor-pointer"
              >
                Cancelar solicitação
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[#4B5563] text-[0.98rem] py-5 border-t border-b border-[#CBD5E1]">
            Não há solicitação ativa vinculada ao seu CPF para esta especialidade.
          </p>
        )}
      </main>

      {/* Janela Central de Cancelamento */}
      {modalAberto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!cancelando) setModalAberto(false);
          }}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white border border-[#CBD5E1] border-t-4 border-t-[#B91C1C] rounded max-w-[460px] w-full p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-4 mb-2 border-b border-[#E2E8F0] pb-2">
              <h3 className="text-[1.06rem] font-bold text-[#0B2D63]">
                Cancelar Solicitação — {nomeEspecialidade}
              </h3>
              <button
                type="button"
                disabled={cancelando}
                onClick={() => setModalAberto(false)}
                aria-label="Fechar janela"
                className="text-[#4B5563] hover:text-[#0B2D63] text-[0.9rem] font-bold px-2 py-0.5 border border-[#CBD5E1] rounded bg-[#F8FAFC] cursor-pointer"
              >
                X
              </button>
            </div>

            <p className="text-[#374151] text-[0.92rem] my-3">
              Informe o motivo da desistência da vaga para registro na auditoria da regulação.
            </p>

            {erroMotivo && (
              <p className="text-[#B91C1C] border-l-4 border-l-[#B91C1C] pl-3 py-1 text-[0.88rem] mb-3 font-semibold">
                {erroMotivo}
              </p>
            )}

            <form onSubmit={handleConfirmarCancelamento}>
              <label className="block text-[0.88rem] font-semibold text-[#1F2937] mb-1.5">
                Motivo do cancelamento
              </label>
              <textarea
                rows={3}
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Ex.: Atendimento já realizado em outra unidade..."
                className="w-full px-3.5 py-2.5 rounded border border-[#94A3B8] bg-white text-[#1F2937] text-[0.92rem] focus:outline-none focus:border-[#1E6FD9] mb-4"
                required
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  disabled={cancelando}
                  className="px-4 py-2 rounded font-medium text-[0.9rem] text-[#374151] border border-[#CBD5E1] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={cancelando}
                  className="bg-[#B91C1C] hover:opacity-90 disabled:opacity-50 text-white font-semibold text-[0.9rem] px-4 py-2 rounded transition-opacity cursor-pointer"
                >
                  {cancelando ? 'Processando...' : 'Confirmar cancelamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ModalAviso
        aberto={avisoSucesso}
        titulo="Solicitação cancelada"
        mensagem={`A solicitação para ${nomeEspecialidade} foi cancelada com sucesso.`}
        tipo="sucesso"
        onFechar={() => {
          setAvisoSucesso(false);
          navigate('/dashboard');
        }}
      />
    </div>
  );
}
