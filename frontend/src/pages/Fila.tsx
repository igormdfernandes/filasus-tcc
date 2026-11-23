import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { ModalAviso } from '../components/ModalAviso';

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

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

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
            className="px-3.5 py-2.5 rounded text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium text-left transition-colors cursor-pointer"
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
        <div className="mb-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-primary hover:underline font-semibold text-[0.92rem] cursor-pointer"
          >
            Voltar para Minhas Solicitações
          </button>
        </div>

        <header className="border-b border-border pb-4 mb-6">
          <h1 className="text-[1.6rem] font-bold text-ink">
            Detalhamento da Solicitação — {nomeEspecialidade} ({sigla?.toUpperCase()})
          </h1>
          <p className="text-ink-soft text-[0.98rem] mt-1">
            Consulta individual de posicionamento na fila regional de regulação.
          </p>
        </header>

        {loading ? (
          <p className="text-ink-soft text-[0.98rem] py-5">
            Carregando dados da solicitação...
          </p>
        ) : meuRegistro ? (
          <div>
            <div className="bg-surface border border-border rounded-md divide-y divide-border text-[0.98rem] mb-6">
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-ink-soft font-medium">Especialidade solicitada</span>
                <span className="font-semibold text-ink">
                  {nomeEspecialidade} ({sigla?.toUpperCase()})
                </span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-ink-soft font-medium">Situação atual</span>
                <span className="font-semibold text-primary">Aguardando regulação</span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-ink-soft font-medium">Posição na fila regional</span>
                <span className="font-semibold text-ink">
                  {meuRegistro.posicaoCalculada}ª posição (de {meuRegistro.total} solicitações ativas na regional)
                </span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-ink-soft font-medium">Previsão estimada</span>
                <span className="font-semibold text-ink">{meuRegistro.textoPrevisao}</span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-ink-soft font-medium">Classificação de prioridade</span>
                <span className="font-semibold text-ink">
                  {meuRegistro.prioridade === 'URGENTE'
                    ? 'Urgência clínica'
                    : meuRegistro.prioridade === 'IDOSO'
                    ? 'Prioridade legal — Idoso (60+)'
                    : 'Fila regular'}
                </span>
              </div>
              <div className="flex justify-between py-3.5 px-5">
                <span className="text-ink-soft font-medium">Município de origem</span>
                <span className="font-semibold text-ink">
                  {meuRegistro.municipio || usuarioLogado?.municipio}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-4 border-t border-border">
              <p className="text-ink-soft text-[0.92rem] leading-relaxed flex-1">
                <strong>Nota de Privacidade (Lei nº 13.709/2018 — LGPD):</strong> A listagem nominal dos demais pacientes é restrita aos profissionais de regulação. Caso não necessite mais deste atendimento, solicite o cancelamento ao lado.
              </p>

              <button
                onClick={() => {
                  setMotivoCancelamento('');
                  setErroMotivo('');
                  setModalAberto(true);
                }}
                className="border border-urgent text-urgent hover:bg-urgent-soft font-semibold text-[0.92rem] px-5 py-2.5 rounded transition-colors shrink-0 self-start sm:self-center cursor-pointer"
              >
                Cancelar solicitação
              </button>
            </div>
          </div>
        ) : (
          <p className="text-ink-soft text-[0.98rem] py-5 border-t border-b border-border">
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
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-surface border border-border rounded-md max-w-[460px] w-full p-6 shadow-md"
          >
            <div className="flex items-start justify-between gap-4 mb-2">
              <h3 className="text-[1.08rem] font-semibold text-ink">
                Cancelar Solicitação — {nomeEspecialidade}
              </h3>
              <button
                type="button"
                disabled={cancelando}
                onClick={() => setModalAberto(false)}
                aria-label="Fechar janela"
                className="text-ink-soft hover:text-ink text-[0.9rem] font-semibold px-2 py-0.5 rounded hover:bg-surface-sunken transition-colors cursor-pointer"
              >
                X
              </button>
            </div>

            <p className="text-ink-soft text-[0.92rem] mb-4">
              Informe o motivo da desistência da vaga para registro na auditoria da regulação.
            </p>

            {erroMotivo && (
              <div className="bg-urgent-soft border-l-4 border-l-urgent text-urgent text-[0.88rem] px-3 py-2 mb-3">
                {erroMotivo}
              </div>
            )}

            <form onSubmit={handleConfirmarCancelamento}>
              <label className="block text-[0.88rem] font-semibold text-ink mb-1.5">
                Motivo do cancelamento
              </label>
              <textarea
                rows={3}
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Ex.: Atendimento já realizado em outra unidade..."
                className="w-full px-3.5 py-2.5 rounded border border-border bg-white text-ink text-[0.92rem] focus:outline-none focus:border-primary mb-4"
                required
              />

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  disabled={cancelando}
                  className="px-4 py-2 rounded font-medium text-[0.9rem] text-ink-soft hover:bg-surface-sunken transition-colors cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={cancelando}
                  className="bg-urgent hover:opacity-90 disabled:opacity-50 text-white font-semibold text-[0.9rem] px-4 py-2 rounded transition-opacity cursor-pointer"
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
