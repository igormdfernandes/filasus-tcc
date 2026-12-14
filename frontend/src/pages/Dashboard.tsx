import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ModalAviso } from '../components/ModalAviso';
import { CabecalhoPaciente } from '../components/CabecalhoPaciente';

export function Dashboard() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<any | null>(null);
  const [filas, setFilas] = useState<any[]>([]);
  const [historico, setHistorico] = useState<any[]>([]);
  const [filtroHistorico, setFiltroHistorico] = useState<'TODOS' | 'CONCLUIDO' | 'CANCELADO'>('TODOS');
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
        const [respAtivas, respHist] = await Promise.all([
          api.get('/fila/paciente/' + user.cpf),
          api.get('/fila/paciente/' + user.cpf + '/historico'),
        ]);
        const lista = respAtivas.data || [];
        setFilas(lista);
        setHistorico(respHist.data || []);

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
      const response = await api.post(`/fila/${idCancelado}/cancelar`, {
        motivo: motivoLimpo,
        posConfirmacao: true,
      });

      const repassadaUrgencia = Boolean(response.data?.vagaRepassadaUrgencia);

      setFilas((prev) => prev.filter((f) => f.id !== idCancelado));
      if (usuario?.cpf) {
        api
          .get('/fila/paciente/' + usuario.cpf + '/historico')
          .then((r) => setHistorico(r.data || []))
          .catch(() => {});
      }
      setCancelando(false);
      setItemParaCancelar(null);
      setMotivoCancelamento('');

      setAvisoModal({
        aberto: true,
        titulo: `Agendamento cancelado — ${nomeEsp}`,
        mensagem: repassadaUrgencia
          ? 'O cancelamento e a justificativa foram registrados na Central de Regulação, e a vaga liberada foi repassada automaticamente para a fila de urgência clínica da regional.'
          : 'O cancelamento e a justificativa informada foram registrados no histórico da Central de Regulação.',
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
  const historicoFiltrado =
    filtroHistorico === 'TODOS'
      ? historico
      : historico.filter((h) => h.status === filtroHistorico);

  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      <CabecalhoPaciente ativo="dashboard" />

      <main className="flex-1 w-full px-6 md:px-10 py-8">
        <div className="border-b border-[#CBD5E1] pb-4 mb-7 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h1 className="text-[1.55rem] font-bold text-[#0B2D63]">
              Acompanhamento de Solicitações
            </h1>
            <p className="text-[#4B5563] text-[0.98rem] mt-1">
              Paciente: <strong className="text-[#1F2937]">{usuario?.nome}</strong> | Município:{' '}
              <strong className="text-[#1F2937]">{usuario?.municipio || 'Lagoa do Itaenga'}</strong>
            </p>
          </div>
          <div className="text-[0.95rem] text-[#4B5563]">
            Em espera: <strong className="text-[#0B2D63]">{loading ? '-' : aguardando.length}</strong> | Agendadas:{' '}
            <strong className="text-[#0B2D63]">{loading ? '-' : agendadas.length}</strong> | Histórico:{' '}
            <strong className="text-[#0B2D63]">{loading ? '-' : historico.length}</strong>
          </div>
        </div>

        {/* Atendimentos Agendados (Status === 'VEZ') — Sem fundos coloridos em textos */}
        {!loading && agendadas.length > 0 && (
          <section className="mb-8">
            <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#5AA828] pl-3 mb-3.5">
              Atendimentos Agendados pela Regulação
            </h2>

            <div className="bg-white border border-[#CBD5E1] rounded divide-y divide-[#E2E8F0]">
              {agendadas.map((item) => {
                const confirmada = Boolean(presencasConfirmadas[item.id]);

                return (
                  <div
                    key={item.id}
                    className={`p-5 border-l-4 ${
                      confirmada ? 'border-l-[#1351B4]' : 'border-l-[#5AA828]'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-baseline gap-3 flex-wrap">
                          <span className="font-bold text-[1.1rem] text-[#0B2D63]">
                            {item.especialidade.nome} ({item.especialidade.sigla})
                          </span>
                          {item.numeroRegistro && (
                            <span className="text-[0.88rem] font-semibold text-[#4B5563]">
                              Registro nº {item.numeroRegistro}
                            </span>
                          )}
                          <span className="text-[#94A3B8]">—</span>
                          <span
                            className={`text-[0.95rem] font-semibold ${
                              confirmada ? 'text-[#1351B4]' : 'text-[#1E6B34]'
                            }`}
                          >
                            {confirmada
                              ? 'Presença confirmada (aguardando data do atendimento)'
                              : 'Vaga liberada (confirmação pendente)'}
                          </span>
                        </div>

                        <p className="text-[0.96rem] text-[#374151]">
                          Data: <strong>{item.atendimento?.dataAgendada || 'A definir'}</strong> às{' '}
                          <strong>{item.atendimento?.horaAgendada || 'A definir'}</strong> | Profissional:{' '}
                          <strong>{item.atendimento?.medico || 'Equipe Médica'}</strong> | Local:{' '}
                          <strong>
                            {item.atendimento?.local || `Unidade Regional (${item.geres})`}
                          </strong>
                        </p>

                        <p className="text-[0.88rem] text-[#6B7280]">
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
                            className="bg-[#1E6FD9] hover:bg-[#1351B4] disabled:opacity-50 text-white font-semibold text-[0.92rem] px-5 py-2.5 rounded transition-colors cursor-pointer"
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
                            className="border border-[#B91C1C] text-[#B91C1C] hover:bg-[#FEF2F2] font-semibold text-[0.9rem] px-4 py-2 rounded transition-colors cursor-pointer"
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
          <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#1E6FD9] pl-3 mb-3.5">
            Solicitações em Fila de Espera
          </h2>

          {loading ? (
            <p className="text-[#4B5563] text-[0.98rem] py-5">
              Consultando registros na base estadual...
            </p>
          ) : aguardando.length === 0 ? (
            <p className="text-[#4B5563] text-[0.98rem] py-5 border-t border-b border-[#CBD5E1]">
              Não constam solicitações pendentes em fila de espera para o CPF informado.
            </p>
          ) : (
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
              <table className="w-full text-left border-collapse text-[0.96rem]">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-[#E3EDF9] text-[#0B2D63] text-[0.84rem] uppercase">
                    <th className="py-3.5 px-4 font-bold">Registro</th>
                    <th className="py-3.5 px-4 font-bold">Especialidade</th>
                    <th className="py-3.5 px-4 font-bold">Posição Regional</th>
                    <th className="py-3.5 px-4 font-bold">Previsão Estimada</th>
                    <th className="py-3.5 px-4 font-bold">Prioridade</th>
                    <th className="py-3.5 px-4 font-bold">Regional</th>
                    <th className="py-3.5 px-4 font-bold text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {aguardando.map((fila) => (
                    <tr key={fila.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-4 px-4 font-semibold text-[#0B2D63] whitespace-nowrap">
                        {fila.numeroRegistro || '-'}
                      </td>
                      <td className="py-4 px-4 font-semibold text-[#1F2937]">
                        {fila.especialidade.nome} ({fila.especialidade.sigla})
                      </td>
                      <td className="py-4 px-4 text-[#1F2937]">
                        <strong>{fila.posicaoCalculada}ª</strong> de {fila.total}
                      </td>
                      <td className="py-4 px-4 text-[#374151]">
                        {fila.textoPrevisao}
                      </td>
                      <td className="py-4 px-4 text-[#374151]">
                        {fila.prioridade === 'IDOSO'
                          ? 'Idoso (60+)'
                          : fila.prioridade === 'URGENTE'
                          ? 'Urgência clínica'
                          : 'Regular'}
                      </td>
                      <td className="py-4 px-4 text-[#374151]">
                        {fila.geres || '-'}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <a
                          href={`#/fila/${fila.especialidade.sigla}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/fila/${fila.especialidade.sigla}`);
                          }}
                          className="text-[#0047AB] hover:text-[#002D72] underline decoration-[#0047AB] font-medium text-[0.95rem] cursor-pointer"
                        >
                          Detalhar
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Histórico de Agendamentos (Atendidos, Data Encerrada e Cancelados) */}
        <section className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
            <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#0B2D63] pl-3">
              Histórico de Agendamentos e Solicitações ({historicoFiltrado.length})
            </h2>

            {!loading && historico.length > 0 && (
              <div className="flex items-center gap-2 text-[0.88rem]">
                <label htmlFor="filtro-hist-paciente" className="font-semibold text-[#374151]">
                  Exibir:
                </label>
                <select
                  id="filtro-hist-paciente"
                  value={filtroHistorico}
                  onChange={(e) =>
                    setFiltroHistorico(e.target.value as 'TODOS' | 'CONCLUIDO' | 'CANCELADO')
                  }
                  className="px-3 py-1.5 rounded border border-[#94A3B8] bg-white text-[#1F2937] font-medium focus:outline-none focus:border-[#1E6FD9]"
                >
                  <option value="TODOS">Todos os registros ({historico.length})</option>
                  <option value="CONCLUIDO">
                    Atendidos / Data encerrada ({historico.filter((h) => h.status === 'CONCLUIDO').length})
                  </option>
                  <option value="CANCELADO">
                    Cancelados ({historico.filter((h) => h.status === 'CANCELADO').length})
                  </option>
                </select>
              </div>
            )}
          </div>

          {loading ? (
            <p className="text-[#4B5563] text-[0.95rem] py-4">Carregando histórico...</p>
          ) : historicoFiltrado.length === 0 ? (
            <p className="text-[#4B5563] text-[0.95rem] py-5 border-t border-b border-[#CBD5E1]">
              Não constam agendamentos concluídos ou cancelados no seu histórico.
            </p>
          ) : (
            <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
              <table className="w-full text-left border-collapse text-[0.93rem]">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-[#E3EDF9] text-[#0B2D63] text-[0.82rem] uppercase">
                    <th className="py-3.5 px-4 font-bold">Registro</th>
                    <th className="py-3.5 px-4 font-bold">Especialidade</th>
                    <th className="py-3.5 px-4 font-bold">Situação</th>
                    <th className="py-3.5 px-4 font-bold">Data / Local do Atendimento</th>
                    <th className="py-3.5 px-4 font-bold">Observação / Justificativa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {historicoFiltrado.map((item) => {
                    const isCancelado = item.status === 'CANCELADO';
                    const situacaoTexto = isCancelado
                      ? item.canceladoAposConfirmacao
                        ? 'Cancelado (pós-confirmação)'
                        : 'Cancelado'
                      : item.atendimento?.realizado
                      ? 'Atendimento concluído'
                      : 'Data de atendimento encerrada';

                    return (
                      <tr key={item.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 px-4 font-semibold text-[#0B2D63] whitespace-nowrap">
                          {item.numeroRegistro || '-'}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#1F2937]">
                          {item.especialidade?.nome} ({item.especialidade?.sigla})
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`font-semibold ${
                              isCancelado
                                ? 'text-[#B91C1C]'
                                : item.atendimento?.realizado
                                ? 'text-[#1E6B34]'
                                : 'text-[#4B5563]'
                            }`}
                          >
                            {situacaoTexto}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#374151]">
                          {item.atendimento ? (
                            <div>
                              <div>
                                <strong>{item.atendimento.dataAgendada}</strong> às{' '}
                                <strong>{item.atendimento.horaAgendada}</strong>
                              </div>
                              <div className="text-[0.84rem] text-[#6B7280]">
                                {item.atendimento.local} — {item.atendimento.medico}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#6B7280]">Sem agendamento prévio (em fila)</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-[#374151] max-w-[340px]">
                          {isCancelado ? (
                            <div>
                              <div>{item.motivoCancelamento || 'Cancelado pelo sistema'}</div>
                              {item.dataCancelamento && (
                                <div className="text-[0.82rem] text-[#6B7280] mt-0.5">
                                  Em {new Date(item.dataCancelamento).toLocaleString('pt-BR')}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[#6B7280]">
                              {item.atendimento?.presencaConfirmada
                                ? 'Presença havia sido confirmada pelo paciente.'
                                : 'Sem registro prévio de confirmação eletrônica.'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white border border-[#CBD5E1] border-t-4 border-t-[#B91C1C] rounded max-w-[460px] w-full p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-4 mb-2 border-b border-[#E2E8F0] pb-2">
              <h3 className="text-[1.06rem] font-bold text-[#0B2D63]">
                Cancelar Agendamento — {itemParaCancelar.especialidade?.nome}
              </h3>
              <button
                type="button"
                disabled={cancelando}
                onClick={() => setItemParaCancelar(null)}
                aria-label="Fechar janela"
                className="text-[#4B5563] hover:text-[#0B2D63] text-[0.9rem] font-bold px-2 py-0.5 border border-[#CBD5E1] rounded bg-[#F8FAFC] cursor-pointer"
              >
                X
              </button>
            </div>

            <p className="text-[#374151] text-[0.92rem] my-3">
              Cancelamento de atendimento com presença já confirmada para{' '}
              <strong>{itemParaCancelar.atendimento?.dataAgendada}</strong> às{' '}
              <strong>{itemParaCancelar.atendimento?.horaAgendada}</strong>. Informe a justificativa para registro na auditoria da {itemParaCancelar.geres}.
            </p>

            {erroMotivo && (
              <p className="text-[#B91C1C] border-l-4 border-l-[#B91C1C] pl-3 py-1 text-[0.88rem] mb-3 font-semibold">
                {erroMotivo}
              </p>
            )}

            <form onSubmit={handleConfirmarCancelamentoAgendado}>
              <label className="block text-[0.88rem] font-semibold text-[#1F2937] mb-1.5">
                Justificativa do cancelamento
              </label>
              <textarea
                rows={3}
                value={motivoCancelamento}
                onChange={(e) => setMotivoCancelamento(e.target.value)}
                placeholder="Descreva o motivo do cancelamento..."
                className="w-full px-3.5 py-2.5 rounded border border-[#94A3B8] bg-white text-[#1F2937] text-[0.92rem] focus:outline-none focus:border-[#1E6FD9] mb-4"
                required
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setItemParaCancelar(null)}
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
        aberto={avisoModal.aberto}
        titulo={avisoModal.titulo}
        mensagem={avisoModal.mensagem}
        tipo={avisoModal.tipo}
        onFechar={() => setAvisoModal((prev) => ({ ...prev, aberto: false }))}
      />
    </div>
  );
}
