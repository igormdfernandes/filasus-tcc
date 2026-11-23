import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ModalAviso } from '../components/ModalAviso';

export function Dashboard() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<any | null>(null);
  const [filas, setFilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [presencasConfirmadas, setPresencasConfirmadas] = useState<Record<string, boolean>>(() => {
    try {
      const salvo = localStorage.getItem('@FilaSUS:presencas');
      return salvo ? JSON.parse(salvo) : {};
    } catch {
      return {};
    }
  });
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);

  const [itemParaCancelar, setItemParaCancelar] = useState<any | null>(null);
  const [motivoCancelamento, setMotivoCancelamento] = useState('');
  const [erroMotivo, setErroMotivo] = useState('');
  const [cancelando, setCancelando] = useState(false);

  const [avisoModal, setAvisoModal] = useState<{
    aberto: boolean;
    titulo: string;
    mensagem: string;
    tipo: 'sucesso' | 'erro' | 'info';
  }>({
    aberto: false,
    titulo: '',
    mensagem: '',
    tipo: 'info',
  });

  useEffect(() => {
    const userStr = localStorage.getItem('@FilaSUS:user');
    if (!userStr) {
      navigate('/');
      return;
    }
    const user = JSON.parse(userStr);
    setUsuario(user);

    const fetchMinhasFilas = async () => {
      try {
        const response = await api.get('/fila/paciente/' + user.cpf);
        const lista = response.data || [];
        setFilas(lista);

        setPresencasConfirmadas((prev) => {
          const novo = { ...prev };
          for (const item of lista) {
            if (item.presencaConfirmada || item.atendimento?.presencaConfirmada) {
              novo[item.id] = true;
            }
          }
          localStorage.setItem('@FilaSUS:presencas', JSON.stringify(novo));
          return novo;
        });
      } catch (error) {
        console.error('Erro ao buscar as filas:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMinhasFilas();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

  const handleConfirmarPresenca = async (item: any) => {
    try {
      setConfirmandoId(item.id);
      await api.post(`/fila/${item.id}/confirmar-presenca`);
    } catch (error) {
      console.error('Aviso ao persistir confirmação no servidor:', error);
    } finally {
      setPresencasConfirmadas((prev) => {
        const atualizado = { ...prev, [item.id]: true };
        localStorage.setItem('@FilaSUS:presencas', JSON.stringify(atualizado));
        return atualizado;
      });
      setConfirmandoId(null);
      setAvisoModal({
        aberto: true,
        titulo: `Presença confirmada — ${item.especialidade.nome}`,
        mensagem: `Comparecimento confirmado para ${item.atendimento?.dataAgendada || 'data agendada'} às ${item.atendimento?.horaAgendada || ''}. Apresente documento de identificação com foto, Cartão SUS e encaminhamento médico na unidade.`,
        tipo: 'sucesso',
      });
    }
  };

  const handleConfirmarCancelamentoAgendado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemParaCancelar) return;

    const motivoLimpo = motivoCancelamento.trim();
    if (!motivoLimpo) {
      setErroMotivo('Informe a justificativa do cancelamento.');
      return;
    }

    const nomeEsp = itemParaCancelar.especialidade?.nome || 'Especialidade';
    const idCancelado = itemParaCancelar.id;

    try {
      setCancelando(true);
      setErroMotivo('');
      await api.post(`/fila/${idCancelado}/cancelar`, {
        motivo: motivoLimpo,
        posConfirmacao: true,
      });

      setFilas((prev) => prev.filter((f) => f.id !== idCancelado));
      setCancelando(false);
      setItemParaCancelar(null);
      setMotivoCancelamento('');

      setAvisoModal({
        aberto: true,
        titulo: `Agendamento cancelado — ${nomeEsp}`,
        mensagem:
          'O cancelamento e a justificativa informada foram registrados no histórico da Central de Regulação.',
        tipo: 'sucesso',
      });
    } catch (error: any) {
      console.error('Erro ao cancelar agendamento:', error);
      setCancelando(false);
      const msg =
        error.response?.data?.error || 'Não foi possível cancelar o agendamento.';
      setErroMotivo(msg);
    }
  };

  const agendadas = filas.filter((f) => f.status === 'VEZ');
  const aguardando = filas.filter((f) => f.status === 'AGUARDANDO');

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
            className="px-3.5 py-2.5 rounded bg-white/15 text-white font-semibold text-left cursor-pointer"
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
        <header className="border-b border-border pb-4 mb-7 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h1 className="text-[1.6rem] font-bold text-ink">
              Acompanhamento de Solicitações
            </h1>
            <p className="text-ink-soft text-[0.98rem] mt-1">
              Paciente: <strong className="text-ink">{usuario?.nome}</strong> | Município:{' '}
              <strong className="text-ink">{usuario?.municipio || 'Lagoa do Itaenga'}</strong>
            </p>
          </div>
          <div className="text-[0.95rem] text-ink-soft">
            Em espera: <strong className="text-ink">{loading ? '-' : aguardando.length}</strong> | Agendadas:{' '}
            <strong className="text-ink">{loading ? '-' : agendadas.length}</strong>
          </div>
        </header>

        {/* Seção de Consultas Agendadas (Status === 'VEZ') */}
        {!loading && agendadas.length > 0 && (
          <section className="mb-8">
            <h2 className="text-[1.05rem] font-bold text-ink uppercase tracking-wider mb-3">
              Atendimentos Agendados pela Regulação
            </h2>

            <div className="bg-surface border border-border rounded-md divide-y divide-border">
              {agendadas.map((item) => {
                const confirmada = Boolean(presencasConfirmadas[item.id]);

                return (
                  <div
                    key={item.id}
                    className={`p-5 border-l-4 ${
                      confirmada ? 'border-l-primary' : 'border-l-success'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-bold text-[1.1rem] text-ink">
                            {item.especialidade.nome} ({item.especialidade.sigla})
                          </span>
                          <span
                            className={`text-[0.82rem] font-semibold px-2.5 py-0.5 rounded ${
                              confirmada
                                ? 'bg-primary-soft text-primary-dark'
                                : 'bg-success-soft text-success'
                            }`}
                          >
                            {confirmada
                              ? 'Presença confirmada — Aguardando data do atendimento'
                              : 'Vaga liberada — Confirmação pendente'}
                          </span>
                        </div>

                        <p className="text-[0.95rem] text-ink-soft">
                          Data: <strong className="text-ink">{item.atendimento?.dataAgendada || 'A definir'}</strong> às{' '}
                          <strong className="text-ink">{item.atendimento?.horaAgendada || 'A definir'}</strong> | Profissional:{' '}
                          <strong className="text-ink">{item.atendimento?.medico || 'Equipe Médica'}</strong> | Local:{' '}
                          <strong className="text-ink">
                            {item.atendimento?.local || `Unidade Regional (${item.geres})`}
                          </strong>
                        </p>

                        <p className="text-[0.88rem] text-ink-faint">
                          {confirmada
                            ? 'Compareça com 30 minutos de antecedência portando documento com foto, Cartão SUS e guia de encaminhamento.'
                            : `Regulação ${item.geres} (Sede ${item.sedeGeres}). Confirme sua presença para validar o agendamento.`}
                        </p>
                      </div>

                      <div className="shrink-0 self-start lg:self-center">
                        {!confirmada ? (
                          <button
                            onClick={() => handleConfirmarPresenca(item)}
                            disabled={confirmandoId === item.id}
                            className="bg-success hover:opacity-90 disabled:opacity-50 text-white font-semibold text-[0.92rem] px-5 py-2.5 rounded transition-opacity cursor-pointer"
                          >
                            {confirmandoId === item.id
                              ? 'Confirmando...'
                              : 'Confirmar presença'}
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setMotivoCancelamento('');
                              setErroMotivo('');
                              setItemParaCancelar(item);
                            }}
                            className="border border-urgent text-urgent hover:bg-urgent-soft font-semibold text-[0.9rem] px-4 py-2 rounded transition-colors cursor-pointer"
                          >
                            Cancelar comparecimento
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Tabela Formal de Solicitações em Fila de Espera */}
        <section>
          <h2 className="text-[1.05rem] font-bold text-ink uppercase tracking-wider mb-3">
            Solicitações em Fila de Espera
          </h2>

          {loading ? (
            <p className="text-ink-soft text-[0.98rem] py-5">
              Consultando registros na base estadual...
            </p>
          ) : aguardando.length === 0 ? (
            <p className="text-ink-soft text-[0.98rem] py-5 border-t border-b border-border">
              Não constam solicitações pendentes em fila de espera para o CPF informado.
            </p>
          ) : (
            <div className="bg-surface border border-border rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse text-[0.96rem]">
                <thead>
                  <tr className="border-b border-border bg-surface-sunken/50 text-ink-soft text-[0.82rem] uppercase">
                    <th className="py-3.5 px-4 font-semibold">Especialidade</th>
                    <th className="py-3.5 px-4 font-semibold">Posição Regional</th>
                    <th className="py-3.5 px-4 font-semibold">Previsão Estimada</th>
                    <th className="py-3.5 px-4 font-semibold">Prioridade</th>
                    <th className="py-3.5 px-4 font-semibold">Regional</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {aguardando.map((fila) => (
                    <tr key={fila.id} className="hover:bg-bg/60">
                      <td className="py-4 px-4 font-semibold text-ink">
                        {fila.especialidade.nome} ({fila.especialidade.sigla})
                      </td>
                      <td className="py-4 px-4 text-ink">
                        <strong>{fila.posicaoCalculada}ª</strong> de {fila.total}
                      </td>
                      <td className="py-4 px-4 text-ink-soft">
                        {fila.textoPrevisao}
                      </td>
                      <td className="py-4 px-4 text-ink-soft">
                        {fila.prioridade === 'IDOSO'
                          ? 'Idoso (60+)'
                          : fila.prioridade === 'URGENTE'
                          ? 'Urgência clínica'
                          : 'Regular'}
                      </td>
                      <td className="py-4 px-4 text-ink-soft">
                        {fila.geres || '-'}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => navigate(`/fila/${fila.especialidade.sigla}`)}
                          className="text-primary hover:underline font-semibold text-[0.94rem] cursor-pointer"
                        >
                          Detalhar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Janela Central de Justificativa de Cancelamento Pós-Confirmação */}
      {itemParaCancelar && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!cancelando) setItemParaCancelar(null);
          }}
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-surface border border-border border-l-4 border-l-warning rounded-md max-w-[460px] w-full p-6 shadow-md"
          >
            <div className="flex items-start justify-between gap-4 mb-2">
              <h3 className="text-[1.08rem] font-semibold text-ink">
                Cancelar Agendamento — {itemParaCancelar.especialidade?.nome}
              </h3>
              <button
                type="button"
                disabled={cancelando}
                onClick={() => setItemParaCancelar(null)}
                aria-label="Fechar janela"
                className="text-ink-soft hover:text-ink text-[0.9rem] font-semibold px-2 py-0.5 rounded hover:bg-surface-sunken transition-colors cursor-pointer"
              >
                X
              </button>
            </div>

            <p className="text-ink-soft text-[0.92rem] mb-4">
              Cancelamento de atendimento com presença já confirmada para{' '}
              <strong>{itemParaCancelar.atendimento?.dataAgendada}</strong> às{' '}
              <strong>{itemParaCancelar.atendimento?.horaAgendada}</strong>. Informe a justificativa para registro na auditoria da {itemParaCancelar.geres}.
            </p>

            {erroMotivo && (
              <div className="bg-urgent-soft border-l-4 border-l-urgent text-urgent text-[0.88rem] px-3 py-2 mb-3">
                {erroMotivo}
              </div>
            )}

            <form onSubmit={handleConfirmarCancelamentoAgendado}>
              <label className="block text-[0.88rem] font-semibold text-ink mb-1.5">
                Justificativa do cancelamento
              </label>
              <textarea
                rows={3}
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Descreva o motivo do cancelamento..."
                className="w-full px-3.5 py-2.5 rounded border border-border bg-white text-ink text-[0.92rem] focus:outline-none focus:border-primary mb-4"
                required
              />

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setItemParaCancelar(null)}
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
        aberto={avisoModal.aberto}
        titulo={avisoModal.titulo}
        mensagem={avisoModal.mensagem}
        tipo={avisoModal.tipo}
        onFechar={() => setAvisoModal((prev) => ({ ...prev, aberto: false }))}
      />
    </div>
  );
}
