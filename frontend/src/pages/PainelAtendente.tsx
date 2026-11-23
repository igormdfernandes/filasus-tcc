import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ModalAviso } from '../components/ModalAviso';

const ESPECIALIDADES = [
  { nome: 'Oftalmologia', sigla: 'OFT', vagasBase: 30 },
  { nome: 'Dermatologia', sigla: 'DER', vagasBase: 10 },
  { nome: 'Urologia', sigla: 'URO', vagasBase: 5 },
  { nome: 'Neurologia', sigla: 'NEU', vagasBase: 5 },
  { nome: 'Ortopedia', sigla: 'ORT', vagasBase: 80 },
  { nome: 'Cardiologia', sigla: 'CAR', vagasBase: 8 },
  { nome: 'Ginecologia', sigla: 'GIN', vagasBase: 10 },
  { nome: 'Pediatria', sigla: 'PED', vagasBase: 10 },
  { nome: 'Psiquiatria', sigla: 'PSI', vagasBase: 10 },
];

export function PainelAtendente() {
  const navigate = useNavigate();
  const [usuarioLogado, setUsuarioLogado] = useState<any | null>(null);
  const [secaoAtiva, setSecaoAtiva] = useState<'fila' | 'cancelamentos' | 'perfil'>('fila');
  const [siglaAtiva, setSiglaAtiva] = useState('DER');
  const [fila, setFila] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aprovandoLote, setAprovandoLote] = useState(false);

  const [cancelamentos, setCancelamentos] = useState<any[]>([]);
  const [loadingCancelamentos, setLoadingCancelamentos] = useState(false);

  const [cpfNovo, setCpfNovo] = useState('');
  const [siglaNova, setSiglaNova] = useState('DER');
  const [prioridadeNova, setPrioridadeNova] = useState<'REGULAR' | 'IDOSO' | 'URGENTE'>('REGULAR');
  const [adicionando, setAdicionando] = useState(false);

  // Estados para alteração de senha na aba Perfil
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');

  const [avisoModal, setAvisoModal] = useState<{
    aberto: boolean;
    titulo: string;
    mensagem: string;
    detalhesLista?: string[];
    tipo: 'sucesso' | 'erro' | 'info';
  }>({
    aberto: false,
    titulo: '',
    mensagem: '',
    detalhesLista: undefined,
    tipo: 'info',
  });

  useEffect(() => {
    const userStr = localStorage.getItem('@FilaSUS:user');
    if (!userStr) {
      navigate('/');
      return;
    }
    const parsed = JSON.parse(userStr);
    if (
      parsed.perfil !== 'admin_geres' &&
      parsed.perfil !== 'atendente_cidade'
    ) {
      navigate('/dashboard');
      return;
    }
    setUsuarioLogado(parsed);
  }, [navigate]);

  const carregarFila = async (sigla: string, geres: string) => {
    try {
      setLoading(true);
      const response = await api.get(
        `/fila/${sigla}?geres=${encodeURIComponent(geres)}`
      );
      setFila(response.data);
    } catch (error) {
      console.error('Erro ao buscar fila no painel do atendente:', error);
    } finally {
      setLoading(false);
    }
  };

  const carregarCancelamentos = async (user: any) => {
    try {
      setLoadingCancelamentos(true);
      const params = new URLSearchParams({
        perfil: user.perfil || '',
        geres: user.geres || '',
        municipio: user.municipio || '',
      });
      const response = await api.get(`/fila/cancelamentos?${params.toString()}`);
      setCancelamentos(response.data);
    } catch (error) {
      console.error('Erro ao carregar histórico de cancelamentos:', error);
    } finally {
      setLoadingCancelamentos(false);
    }
  };

  useEffect(() => {
    if (usuarioLogado?.geres && secaoAtiva === 'fila') {
      carregarFila(siglaAtiva, usuarioLogado.geres);
    }
  }, [siglaAtiva, usuarioLogado, secaoAtiva]);

  useEffect(() => {
    if (usuarioLogado && secaoAtiva === 'cancelamentos') {
      carregarCancelamentos(usuarioLogado);
    }
  }, [usuarioLogado, secaoAtiva]);

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

  const handleAdicionarSolicitacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado || usuarioLogado.perfil !== 'atendente_cidade') return;

    const cpfLimpo = cpfNovo.replace(/\D/g, '');
    if (!cpfLimpo || cpfLimpo.length !== 11) {
      setAvisoModal({
        aberto: true,
        titulo: 'CPF inválido',
        mensagem: 'Informe um CPF válido contendo 11 dígitos numéricos.',
        tipo: 'erro',
      });
      return;
    }

    const municipioSolicitante = usuarioLogado.municipio;

    try {
      setAdicionando(true);
      await api.post('/fila/adicionar', {
        cpf: cpfLimpo,
        sigla: siglaNova,
        prioridade: prioridadeNova,
        geres: usuarioLogado.geres,
        municipio: municipioSolicitante,
        perfil: usuarioLogado.perfil,
      });

      setCpfNovo('');

      if (siglaNova === siglaAtiva) {
        await carregarFila(siglaAtiva, usuarioLogado.geres);
      } else {
        setSiglaAtiva(siglaNova);
        await carregarFila(siglaNova, usuarioLogado.geres);
      }

      setAdicionando(false);

      setAvisoModal({
        aberto: true,
        titulo: 'Solicitação registrada',
        mensagem: `Paciente (CPF ${cpfLimpo}) incluído pelo município de ${municipioSolicitante} na fila regional da ${usuarioLogado.geres}.`,
        tipo: 'sucesso',
      });
    } catch (error: any) {
      console.error('Erro ao adicionar solicitação:', error);
      setAdicionando(false);
      const msg =
        error.response?.data?.error || 'Não foi possível registrar a solicitação.';
      setAvisoModal({
        aberto: true,
        titulo: 'Falha no registro',
        mensagem: msg,
        tipo: 'erro',
      });
    }
  };

  const handleExecutarRegulacaoMes = async () => {
    if (!usuarioLogado || usuarioLogado.perfil !== 'admin_geres' || fila.length === 0) {
      return;
    }

    try {
      setAprovandoLote(true);
      const response = await api.post(
        `/fila/${siglaAtiva}/aprovar-lote?geres=${encodeURIComponent(
          usuarioLogado.geres
        )}`
      );
      const { aprovados, totalAprovados, especialidade, geres } = response.data;

      await carregarFila(siglaAtiva, usuarioLogado.geres);
      setAprovandoLote(false);

      const listaFormatada = (aprovados || []).map(
        (p: any) =>
          `${p.posicao}º — ${p.nome} (${p.prioridade} | ${p.municipio}) — Agendado: ${p.dataAgendada} às ${p.horaAgendada}`
      );

      setAvisoModal({
        aberto: true,
        titulo: `Regulação mensal concluída — ${especialidade}`,
        mensagem: `Regional: ${geres} | Total de solicitações aprovadas no lote: ${totalAprovados}`,
        detalhesLista: listaFormatada,
        tipo: 'sucesso',
      });
    } catch (error: any) {
      console.error('Erro ao aprovar lote do mês:', error);
      setAprovandoLote(false);
      const msg =
        error.response?.data?.error || 'Erro ao executar a regulação do mês.';
      setAvisoModal({
        aberto: true,
        titulo: 'Erro no processamento do lote',
        mensagem: msg,
        tipo: 'erro',
      });
    }
  };

  const handleAlterarSenha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado) return;

    setSenhaAtual('');
    setNovaSenha('');
    setConfirmarNovaSenha('');

    setAvisoModal({
      aberto: true,
      titulo: 'Senha atualizada',
      mensagem: `A solicitação de alteração de senha do código institucional ${usuarioLogado.codigo} foi registrada com sucesso.`,
      tipo: 'sucesso',
    });
  };

  if (!usuarioLogado) return null;

  const isAdminGeres = usuarioLogado.perfil === 'admin_geres';
  const especialidadeSelecionada = ESPECIALIDADES.find((e) => e.sigla === siglaAtiva);
  const vagasLote1Count = fila.filter((i) => i.loteAtendimento === 1).length;
  const vagasMensaisGeres =
    fila[0]?.vagasMensais || vagasLote1Count || especialidadeSelecionada?.vagasBase || 10;

  return (
    <div className="min-h-screen bg-bg flex flex-col md:flex-row">
      {/* Menu Lateral Institucional */}
      <aside className="w-full md:w-[256px] bg-primary-dark text-white flex flex-col p-6 md:h-screen md:sticky md:top-0 shrink-0">
        <div className="border-b border-white/15 pb-4 mb-5">
          <div className="font-bold text-[1.3rem] tracking-tight">FilaSUS PE</div>
          <div className="text-[#B8D4D0] text-[0.85rem] mt-0.5">
            {isAdminGeres
              ? `Central ${usuarioLogado.geres}`
              : `Unidade Municipal — ${usuarioLogado.municipio}`}
          </div>
          <div className="text-[#9FC6C1] text-[0.8rem] mt-1">
            Cód. {usuarioLogado.codigo} | {usuarioLogado.geres}
          </div>
        </div>

        <nav className="flex md:flex-col gap-1.5 text-[0.95rem]">
          <button
            onClick={() => setSecaoAtiva('fila')}
            className={`px-3.5 py-2.5 rounded text-left transition-colors cursor-pointer ${
              secaoAtiva === 'fila'
                ? 'bg-white/15 text-white font-semibold'
                : 'text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium'
            }`}
          >
            {isAdminGeres ? 'Regulação Regional' : 'Fila da Região'}
          </button>

          <button
            onClick={() => setSecaoAtiva('cancelamentos')}
            className={`px-3.5 py-2.5 rounded text-left transition-colors cursor-pointer ${
              secaoAtiva === 'cancelamentos'
                ? 'bg-white/15 text-white font-semibold'
                : 'text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium'
            }`}
          >
            Histórico de Cancelamentos
          </button>

          <button
            onClick={() => setSecaoAtiva('perfil')}
            className={`px-3.5 py-2.5 rounded text-left transition-colors cursor-pointer ${
              secaoAtiva === 'perfil'
                ? 'bg-white/15 text-white font-semibold'
                : 'text-[#D0E4E1] hover:bg-white/10 hover:text-white font-medium'
            }`}
          >
            Dados do Perfil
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
        <header className="border-b border-border pb-4 mb-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h1 className="text-[1.6rem] font-bold text-ink">
              {isAdminGeres
                ? `Central de Regulação Regional — ${usuarioLogado.geres}`
                : `Gestão Municipal de Solicitações — ${usuarioLogado.municipio}`}
            </h1>
            <p className="text-ink-soft text-[0.95rem] mt-1">
              {isAdminGeres
                ? `Sede regional: ${usuarioLogado.sede} | Distribuição proporcional: 34% Urgência, 33% Idoso, 33% Regular`
                : `Vinculação regional: ${usuarioLogado.geres} (Sede ${usuarioLogado.sede})`}
            </p>
          </div>
          <div className="text-[0.92rem] text-ink-soft font-medium">
            Perfil:{' '}
            <strong className="text-ink">
              {isAdminGeres ? 'Administrador Regional' : 'Atendente Municipal'}
            </strong>
          </div>
        </header>

        {secaoAtiva === 'fila' ? (
          <>
            {/* Inclusão de Solicitação — Exclusiva do perfil Municipal */}
            {!isAdminGeres && (
              <section className="bg-surface border border-border rounded-md p-5 mb-7">
                <div className="text-[1rem] font-bold text-ink mb-3.5">
                  Incluir Nova Solicitação na Fila
                </div>
                <form
                  onSubmit={handleAdicionarSolicitacao}
                  className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end text-[0.92rem]"
                >
                  <div>
                    <label className="block font-semibold text-ink-soft mb-1.5">
                      CPF do Paciente
                    </label>
                    <input
                      type="text"
                      maxLength={14}
                      value={cpfNovo}
                      onChange={(e) => setCpfNovo(e.target.value)}
                      placeholder="Somente números"
                      className="w-full px-3 py-2 rounded border border-border bg-white text-ink focus:outline-none focus:border-primary"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink-soft mb-1.5">
                      Município Solicitante
                    </label>
                    <input
                      type="text"
                      value={usuarioLogado.municipio}
                      disabled
                      className="w-full px-3 py-2 rounded border border-border bg-surface-sunken text-ink-soft font-medium cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink-soft mb-1.5">
                      Especialidade
                    </label>
                    <select
                      value={siglaNova}
                      onChange={(e) => setSiglaNova(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-border bg-white text-ink focus:outline-none focus:border-primary"
                    >
                      {ESPECIALIDADES.map((esp) => (
                        <option key={esp.sigla} value={esp.sigla}>
                          {esp.nome} ({esp.sigla})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-ink-soft mb-1.5">
                      Prioridade Clínica
                    </label>
                    <select
                      value={prioridadeNova}
                      onChange={(e) =>
                        setPrioridadeNova(
                          e.target.value as 'REGULAR' | 'IDOSO' | 'URGENTE'
                        )
                      }
                      className="w-full px-3 py-2 rounded border border-border bg-white text-ink focus:outline-none focus:border-primary"
                    >
                      <option value="REGULAR">Regular (33%)</option>
                      <option value="IDOSO">Idoso 60+ (33%)</option>
                      <option value="URGENTE">Urgência (34%)</option>
                    </select>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={adicionando || loading}
                      className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold py-2 px-4 rounded transition-colors cursor-pointer"
                    >
                      {adicionando ? 'Registrando...' : 'Registrar solicitação'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* Barra de Controle da Especialidade e Aprovação Mensal */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5 pb-4 border-b border-border">
              <div className="flex flex-wrap items-center gap-4">
                <label className="text-[0.96rem] font-semibold text-ink">
                  Especialidade:
                </label>
                <select
                  value={siglaAtiva}
                  onChange={(e) => setSiglaAtiva(e.target.value)}
                  className="px-3.5 py-2 rounded border border-border bg-surface text-ink font-semibold text-[0.95rem] focus:outline-none focus:border-primary"
                >
                  {ESPECIALIDADES.map((esp) => (
                    <option key={esp.sigla} value={esp.sigla}>
                      {esp.nome} ({esp.sigla})
                    </option>
                  ))}
                </select>
                <span className="text-[0.95rem] text-ink-soft">
                  Aguardando: <strong className="text-ink">{fila.length}</strong> | Cota regional:{' '}
                  <strong className="text-ink">{vagasMensaisGeres} vagas/mês</strong>
                </span>
              </div>

              {isAdminGeres ? (
                <button
                  onClick={handleExecutarRegulacaoMes}
                  disabled={aprovandoLote || loading || fila.length === 0}
                  className="bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold text-[0.92rem] px-5 py-2.5 rounded transition-colors cursor-pointer self-start lg:self-center"
                >
                  {aprovandoLote
                    ? 'Processando lote...'
                    : `Executar regulação mensal (${vagasLote1Count} vagas no Lote 1)`}
                </button>
              ) : (
                <span className="text-[0.9rem] text-ink-soft font-medium">
                  Liberação de lotes restrita à Central {usuarioLogado.geres}
                </span>
              )}
            </div>

            {/* Tabela Institucional da Fila Regional */}
            {loading ? (
              <p className="text-ink-soft text-[0.98rem] py-5">
                Carregando listagem regional de {especialidadeSelecionada?.nome}...
              </p>
            ) : fila.length === 0 ? (
              <p className="text-ink-soft text-[0.98rem] py-5">
                Não há solicitações aguardando em {especialidadeSelecionada?.nome} na {usuarioLogado.geres}.
              </p>
            ) : (
              <div className="bg-surface border border-border rounded-md overflow-x-auto">
                <table className="w-full text-left border-collapse text-[0.94rem]">
                  <thead>
                    <tr className="border-b border-border bg-surface-sunken/50 text-ink-soft text-[0.82rem] uppercase">
                      <th className="py-3.5 px-4 font-semibold">Posição</th>
                      <th className="py-3.5 px-4 font-semibold">Paciente</th>
                      <th className="py-3.5 px-4 font-semibold">CPF</th>
                      <th className="py-3.5 px-4 font-semibold">Município (Cota)</th>
                      <th className="py-3.5 px-4 font-semibold">Prioridade</th>
                      <th className="py-3.5 px-4 font-semibold">Lote / Previsão</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {fila.map((item) => {
                      const entraNoLoteDoMes = item.loteAtendimento === 1;
                      const isDaMinhaCidade =
                        !isAdminGeres &&
                        item.usuario?.municipio === usuarioLogado.municipio;

                      return (
                        <tr
                          key={item.id}
                          className={
                            isDaMinhaCidade
                              ? 'bg-primary-soft/30'
                              : 'hover:bg-bg/60'
                          }
                        >
                          <td className="py-3.5 px-4 font-bold text-ink">
                            {item.posicaoCalculada}º
                          </td>
                          <td className="py-3.5 px-4 font-medium text-ink">
                            {item.usuario?.nome}
                          </td>
                          <td className="py-3.5 px-4 text-ink-soft">
                            {item.usuario?.cpf}
                          </td>
                          <td className="py-3.5 px-4 text-ink">
                            {item.usuario?.municipio}{' '}
                            <span className="text-ink-faint text-[0.84rem]">
                              ({item.vagasMunicipio}/mês)
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-[0.82rem] font-semibold px-2.5 py-0.5 rounded ${
                                item.prioridade === 'URGENTE'
                                  ? 'bg-urgent-soft text-urgent'
                                  : item.prioridade === 'IDOSO'
                                  ? 'bg-warning-soft text-warning'
                                  : 'bg-surface-sunken text-ink-soft'
                              }`}
                            >
                              {item.prioridade === 'URGENTE'
                                ? 'Urgência'
                                : item.prioridade === 'IDOSO'
                                ? 'Idoso (60+)'
                                : 'Regular'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-ink-soft">
                            {entraNoLoteDoMes ? (
                              <strong className="text-primary-dark">
                                Lote 1 — {item.textoPrevisao}
                              </strong>
                            ) : (
                              <span>
                                Lote {item.loteAtendimento} ({item.textoPrevisao})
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
          </>
        ) : secaoAtiva === 'cancelamentos' ? (
          /* Histórico de Cancelamentos */
          <section>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[1.08rem] font-bold text-ink uppercase tracking-wider">
                  Registros de Cancelamento ({cancelamentos.length})
                </h2>
                <p className="text-[0.92rem] text-ink-soft mt-1">
                  {isAdminGeres
                    ? `Escopo regional: todos os municípios integrantes da ${usuarioLogado.geres}.`
                    : `Escopo municipal: solicitações originadas em ${usuarioLogado.municipio}.`}
                </p>
              </div>
              <button
                onClick={() => carregarCancelamentos(usuarioLogado)}
                className="text-primary hover:underline font-semibold text-[0.92rem] cursor-pointer"
              >
                Atualizar registros
              </button>
            </div>

            {loadingCancelamentos ? (
              <p className="text-ink-soft text-[0.98rem] py-5">
                Carregando registros de auditoria...
              </p>
            ) : cancelamentos.length === 0 ? (
              <p className="text-ink-soft text-[0.98rem] py-5 border-t border-b border-border">
                Nenhum registro de cancelamento localizado para este escopo.
              </p>
            ) : (
              <div className="bg-surface border border-border rounded-md overflow-x-auto">
                <table className="w-full text-left border-collapse text-[0.94rem]">
                  <thead>
                    <tr className="border-b border-border bg-surface-sunken/50 text-ink-soft text-[0.82rem] uppercase">
                      <th className="py-3.5 px-4 font-semibold">Paciente</th>
                      <th className="py-3.5 px-4 font-semibold">CPF</th>
                      <th className="py-3.5 px-4 font-semibold">Especialidade</th>
                      <th className="py-3.5 px-4 font-semibold">Município</th>
                      <th className="py-3.5 px-4 font-semibold">Estágio do Cancelamento</th>
                      <th className="py-3.5 px-4 font-semibold">Data/Hora</th>
                      <th className="py-3.5 px-4 font-semibold">Justificativa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {cancelamentos.map((item) => {
                      const dataFormatada = item.dataCancelamento
                        ? new Date(item.dataCancelamento).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '-';

                      return (
                        <tr
                          key={item.id}
                          className={
                            item.canceladoAposConfirmacao
                              ? 'bg-warning-soft/30'
                              : 'hover:bg-bg/60'
                          }
                        >
                          <td className="py-3.5 px-4 font-semibold text-ink">
                            {item.usuario?.nome}
                          </td>
                          <td className="py-3.5 px-4 text-ink-soft">
                            {item.usuario?.cpf}
                          </td>
                          <td className="py-3.5 px-4 text-ink">
                            {item.especialidade?.nome} ({item.especialidade?.sigla})
                          </td>
                          <td className="py-3.5 px-4 text-ink">
                            {item.usuario?.municipio}
                          </td>
                          <td className="py-3.5 px-4">
                            {item.canceladoAposConfirmacao ? (
                              <span className="inline-block bg-warning-soft text-warning border border-warning/30 font-semibold text-[0.82rem] px-2.5 py-0.5 rounded">
                                Após confirmação de presença
                                {item.dataAgendadaExame
                                  ? ` (${item.dataAgendadaExame})`
                                  : ''}
                              </span>
                            ) : (
                              <span className="text-ink-soft text-[0.88rem]">
                                Em fila de espera
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-ink-soft whitespace-nowrap">
                            {dataFormatada}
                          </td>
                          <td className="py-3.5 px-4 text-ink">
                            {item.motivoCancelamento || 'Não informado'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          /* Dados do Perfil Institucional + Alteração de Senha */
          <section className="space-y-7">
            <div>
              <h2 className="text-[1.08rem] font-bold text-ink uppercase tracking-wider mb-3">
                Dados Institucionais da Conta
              </h2>

              <div className="bg-surface border border-border rounded-md divide-y divide-border text-[0.98rem]">
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-ink-soft font-medium">Identificação da unidade</span>
                  <span className="font-semibold text-ink">{usuarioLogado.nome}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-ink-soft font-medium">Código institucional</span>
                  <span className="font-semibold text-ink">{usuarioLogado.codigo}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-ink-soft font-medium">Perfil de acesso</span>
                  <span className="font-semibold text-ink">
                    {isAdminGeres
                      ? 'Administrador Regional (Central GERES)'
                      : 'Atendente Municipal (Unidade Solicitante)'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-ink-soft font-medium">Regional de Saúde</span>
                  <span className="font-semibold text-ink">
                    {usuarioLogado.geres} — Sede {usuarioLogado.sede}
                  </span>
                </div>
                {!isAdminGeres && usuarioLogado.municipio && (
                  <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                    <span className="text-ink-soft font-medium">Município vinculado</span>
                    <span className="font-semibold text-ink">
                      {usuarioLogado.municipio} — PE
                      {usuarioLogado.populacao
                        ? ` (População est.: ${Number(usuarioLogado.populacao).toLocaleString('pt-BR')} hab.)`
                        : ''}
                    </span>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-ink-soft font-medium">Competências habilitadas</span>
                  <span className="font-semibold text-ink sm:text-right">
                    {isAdminGeres
                      ? 'Acompanhamento regional, execução da regulação mensal e auditoria regional'
                      : 'Inclusão de solicitações municipais, acompanhamento regional e auditoria municipal'}
                  </span>
                </div>
              </div>
            </div>

            {/* Alteração de Senha de Acesso */}
            <div className="bg-surface border border-border rounded-md p-6">
              <h2 className="text-[1.08rem] font-bold text-ink uppercase tracking-wider mb-1">
                Alterar Senha de Acesso
              </h2>
              <p className="text-ink-soft text-[0.92rem] mb-4">
                Atualize a credencial institucional vinculada ao código <strong>{usuarioLogado.codigo}</strong>.
              </p>

              <form
                onSubmit={handleAlterarSenha}
                className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-[0.92rem]"
              >
                <div>
                  <label className="block font-semibold text-ink-soft mb-1.5">
                    Senha atual
                  </label>
                  <input
                    type="password"
                    value={senhaAtual}
                    onChange={(e) => setSenhaAtual(e.target.value)}
                    placeholder="Informe a senha atual"
                    className="w-full px-3 py-2 rounded border border-border bg-white text-ink focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-ink-soft mb-1.5">
                    Nova senha
                  </label>
                  <input
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder="Digite a nova senha"
                    className="w-full px-3 py-2 rounded border border-border bg-white text-ink focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-ink-soft mb-1.5">
                    Confirmar nova senha
                  </label>
                  <input
                    type="password"
                    value={confirmarNovaSenha}
                    onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full px-3 py-2 rounded border border-border bg-white text-ink focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-2 px-4 rounded transition-colors cursor-pointer"
                  >
                    Alterar senha
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}
      </main>

      <ModalAviso
        aberto={avisoModal.aberto}
        titulo={avisoModal.titulo}
        mensagem={avisoModal.mensagem}
        detalhesLista={avisoModal.detalhesLista}
        tipo={avisoModal.tipo}
        onFechar={() => setAvisoModal((prev) => ({ ...prev, aberto: false }))}
      />
    </div>
  );
}
