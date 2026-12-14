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

const normalizarTexto = (texto: string) =>
  String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export function PainelAtendente() {
  const navigate = useNavigate();
  const [usuarioLogado, setUsuarioLogado] = useState<any | null>(null);
  const [secaoAtiva, setSecaoAtiva] = useState<'fila' | 'agendamentos' | 'cancelamentos' | 'perfil'>('fila');
  const [siglaAtiva, setSiglaAtiva] = useState('DER');
  const [fila, setFila] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aprovandoLote, setAprovandoLote] = useState(false);

  // Municípios da GERES (para seleção na conta GERES e filtros)
  const [municipiosGeres, setMunicipiosGeres] = useState<string[]>([]);
  const [municipioNovo, setMunicipioNovo] = useState('');

  // Consulta de Agendamentos Regulados (VEZ) e Atendimentos Realizados (CONCLUIDO)
  const [agendamentos, setAgendamentos] = useState<any[]>([]);
  const [loadingAgendamentos, setLoadingAgendamentos] = useState(false);
  const [statusAgendamentoFiltro, setStatusAgendamentoFiltro] = useState<'VEZ' | 'CONCLUIDO'>('VEZ');
  const [siglaAgendamentoFiltro, setSiglaAgendamentoFiltro] = useState('TODAS');
  const [munAgendamentoFiltro, setMunAgendamentoFiltro] = useState('TODOS');
  const [buscaAgendamento, setBuscaAgendamento] = useState('');

  // Pesquisa por nome, CPF ou nº de registro na fila
  const [buscaPacienteFila, setBuscaPacienteFila] = useState('');

  // Histórico de Cancelamentos (Bloco 1: Registros Individuais)
  const [cancelamentos, setCancelamentos] = useState<any[]>([]);
  const [loadingCancelamentos, setLoadingCancelamentos] = useState(false);
  const [filtroEspIndiv, setFiltroEspIndiv] = useState('TODAS');
  const [filtroMunIndiv, setFiltroMunIndiv] = useState('TODOS');
  const [filtroEstagioIndiv, setFiltroEstagioIndiv] = useState<'TODOS' | 'POS' | 'FILA'>('TODOS');

  // Análise Regional de Cancelamentos (Bloco 2: Exclusivo GERES)
  const [analiseCancelamentos, setAnaliseCancelamentos] = useState<any | null>(null);
  const [loadingAnalise, setLoadingAnalise] = useState(false);
  const [filtroEspAnalise, setFiltroEspAnalise] = useState('TODAS');
  const [ordenacaoRanking, setOrdenacaoRanking] = useState<'absoluto' | 'proporcional'>('absoluto');
  const [filtroMunAnalise, setFiltroMunAnalise] = useState('TODOS');
  const [filtroEstagioAnalise, setFiltroEstagioAnalise] = useState<'TODOS' | 'POS' | 'FILA'>('TODOS');
  const [apenasComCancelamentos, setApenasComCancelamentos] = useState(false);

  const [cpfNovo, setCpfNovo] = useState('');
  const [siglaNova, setSiglaNova] = useState('DER');
  const [prioridadeNova, setPrioridadeNova] = useState<'REGULAR' | 'IDOSO' | 'URGENTE'>('REGULAR');
  const [adicionando, setAdicionando] = useState(false);

  // Cancelamento assistido pelo perfil municipal (solicitado pelo paciente)
  const [itemParaCancelar, setItemParaCancelar] = useState<any | null>(null);
  const [motivoCancelamentoMun, setMotivoCancelamentoMun] = useState('');
  const [erroCancelamentoMun, setErroCancelamentoMun] = useState('');
  const [cancelandoMun, setCancelandoMun] = useState(false);

  // Estados para alteração de senha visual na aba Perfil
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

  const carregarFila = async (sigla: string, user: any) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        geres: user.geres || '',
        perfil: user.perfil || '',
      });
      if (user.perfil === 'atendente_cidade' && user.municipio) {
        params.set('municipio', user.municipio);
      }
      const response = await api.get(`/fila/${sigla}?${params.toString()}`);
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

  const carregarAnaliseCancelamentos = async (geres: string, sigla: string) => {
    try {
      setLoadingAnalise(true);
      const params = new URLSearchParams({
        geres,
        sigla,
      });
      const response = await api.get(`/fila/cancelamentos/analise?${params.toString()}`);
      setAnaliseCancelamentos(response.data);
    } catch (error) {
      console.error('Erro ao carregar análise regional de cancelamentos:', error);
    } finally {
      setLoadingAnalise(false);
    }
  };

  const carregarAgendamentos = async (
    user: any,
    status: 'VEZ' | 'CONCLUIDO',
    sigla: string
  ) => {
    try {
      setLoadingAgendamentos(true);
      const params = new URLSearchParams({
        perfil: user.perfil || '',
        geres: user.geres || '',
        municipio: user.municipio || '',
        status,
        sigla,
      });
      const response = await api.get(`/fila/agendamentos?${params.toString()}`);
      setAgendamentos(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
    } finally {
      setLoadingAgendamentos(false);
    }
  };

  useEffect(() => {
    if (usuarioLogado?.geres && usuarioLogado.perfil === 'admin_geres') {
      api
        .get(`/fila/municipios?geres=${encodeURIComponent(usuarioLogado.geres)}`)
        .then((res) => {
          const nomes = (res.data || []).map((m: any) => m.nome);
          setMunicipiosGeres(nomes);
          if (nomes.length > 0 && !municipioNovo) {
            setMunicipioNovo(usuarioLogado.sede || nomes[0]);
          }
        })
        .catch(() => {});
    }
  }, [usuarioLogado]);

  useEffect(() => {
    if (usuarioLogado?.geres && secaoAtiva === 'fila') {
      carregarFila(siglaAtiva, usuarioLogado);
    }
  }, [siglaAtiva, usuarioLogado, secaoAtiva]);

  useEffect(() => {
    if (usuarioLogado && secaoAtiva === 'agendamentos') {
      carregarAgendamentos(usuarioLogado, statusAgendamentoFiltro, siglaAgendamentoFiltro);
    }
  }, [usuarioLogado, secaoAtiva, statusAgendamentoFiltro, siglaAgendamentoFiltro]);

  useEffect(() => {
    if (usuarioLogado && secaoAtiva === 'cancelamentos') {
      carregarCancelamentos(usuarioLogado);
    }
  }, [usuarioLogado, secaoAtiva]);

  useEffect(() => {
    if (
      usuarioLogado &&
      usuarioLogado.perfil === 'admin_geres' &&
      secaoAtiva === 'cancelamentos'
    ) {
      carregarAnaliseCancelamentos(usuarioLogado.geres, filtroEspAnalise);
    }
  }, [usuarioLogado, secaoAtiva, filtroEspAnalise]);

  const handleLogout = () => {
    localStorage.removeItem('@FilaSUS:token');
    localStorage.removeItem('@FilaSUS:user');
    navigate('/');
  };

  const handleAdicionarSolicitacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioLogado) return;

    const cpfLimpo = cpfNovo.trim();
    if (!/^\d{11}$/.test(cpfLimpo)) {
      setAvisoModal({
        aberto: true,
        titulo: 'CPF inválido',
        mensagem: 'Informe um CPF válido contendo exatamente 11 dígitos numéricos.',
        tipo: 'erro',
      });
      return;
    }

    const municipioSolicitante =
      usuarioLogado.perfil === 'admin_geres'
        ? municipioNovo || usuarioLogado.sede
        : usuarioLogado.municipio;

    try {
      setAdicionando(true);
      const response = await api.post('/fila/adicionar', {
        cpf: cpfLimpo,
        sigla: siglaNova,
        prioridade: prioridadeNova,
        geres: usuarioLogado.geres,
        municipio: municipioSolicitante,
        perfil: usuarioLogado.perfil,
      });

      const numReg = response.data?.solicitacao?.numeroRegistro;
      const munFinal = response.data?.solicitacao?.usuario?.municipio || municipioSolicitante;

      setCpfNovo('');

      if (siglaNova === siglaAtiva) {
        await carregarFila(siglaAtiva, usuarioLogado);
      } else {
        setSiglaAtiva(siglaNova);
        await carregarFila(siglaNova, usuarioLogado);
      }

      setAdicionando(false);

      setAvisoModal({
        aberto: true,
        titulo: 'Solicitação registrada',
        mensagem: `${numReg ? `Registro nº ${numReg} — ` : ''}Paciente (CPF ${cpfLimpo}) incluído para o município de ${munFinal} na fila regional da ${usuarioLogado.geres}.`,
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
        )}`,
        { perfil: usuarioLogado.perfil, geres: usuarioLogado.geres }
      );
      const { aprovados, totalAprovados, especialidade, geres } = response.data;

      await carregarFila(siglaAtiva, usuarioLogado);
      setAprovandoLote(false);

      const listaFormatada = (aprovados || []).map(
        (p: any) =>
          `${p.posicao}º — [Reg. ${p.numeroRegistro || '-'}] ${p.nome} (${p.prioridade} | ${p.municipio}) — Agendado: ${p.dataAgendada} às ${p.horaAgendada}`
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

  const handleConfirmarCancelamentoMunicipal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemParaCancelar || !usuarioLogado) return;

    const motivoLimpo = motivoCancelamentoMun.trim();
    if (!motivoLimpo) {
      setErroCancelamentoMun('Informe a justificativa do cancelamento solicitada pelo paciente.');
      return;
    }

    const nomePaciente = itemParaCancelar.usuario?.nome || 'Paciente';
    const nomeEsp =
      itemParaCancelar.especialidade?.nome || especialidadeSelecionada?.nome || siglaAtiva;
    const numReg = itemParaCancelar.numeroRegistro;
    const idCancelado = itemParaCancelar.id;

    try {
      setCancelandoMun(true);
      setErroCancelamentoMun('');
      const resp = await api.post(`/fila/${idCancelado}/cancelar`, {
        motivo: motivoLimpo,
        realizadoPorPerfil: usuarioLogado.perfil,
        municipioOperador: usuarioLogado.municipio,
        geresOperador: usuarioLogado.geres,
      });

      const repassadaUrgencia = Boolean(resp.data?.vagaRepassadaUrgencia);

      if (secaoAtiva === 'agendamentos') {
        await carregarAgendamentos(
          usuarioLogado,
          statusAgendamentoFiltro,
          siglaAgendamentoFiltro
        );
      } else {
        await carregarFila(siglaAtiva, usuarioLogado);
      }
      await carregarCancelamentos(usuarioLogado);

      setCancelandoMun(false);
      setItemParaCancelar(null);
      setMotivoCancelamentoMun('');

      setAvisoModal({
        aberto: true,
        titulo: `Solicitação cancelada — ${nomeEsp}`,
        mensagem: repassadaUrgencia
          ? `${numReg ? `Registro nº ${numReg} — ` : ''}A solicitação de ${nomePaciente} foi cancelada e a vaga agendada foi repassada automaticamente para a fila de urgência clínica da regional.`
          : `${numReg ? `Registro nº ${numReg} — ` : ''}A solicitação de ${nomePaciente} foi cancelada e registrada no histórico de cancelamentos.`,
        tipo: 'sucesso',
      });
    } catch (error: any) {
      console.error('Erro ao cancelar solicitação:', error);
      setCancelandoMun(false);
      setErroCancelamentoMun(
        error.response?.data?.error || 'Não foi possível registrar o cancelamento.'
      );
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

  // Filtragem por nome, CPF ou nº de registro na lista de espera (Município e GERES)
  const termoBuscaNorm = normalizarTexto(buscaPacienteFila);
  const filaExibida = termoBuscaNorm
    ? fila.filter((item) => {
        const nomeNorm = normalizarTexto(item.usuario?.nome || '');
        const cpfLimpo = String(item.usuario?.cpf || '').replace(/\D/g, '');
        const regStr = String(item.numeroRegistro || '');
        const termoDigitos = termoBuscaNorm.replace(/\D/g, '');
        return (
          nomeNorm.includes(termoBuscaNorm) ||
          (termoDigitos.length > 0 &&
            (cpfLimpo.includes(termoDigitos) || regStr.includes(termoDigitos)))
        );
      })
    : fila;

  // Filtragem da aba Agendamentos / Atendimentos Realizados (Município e GERES)
  const termoAgendNorm = normalizarTexto(buscaAgendamento);
  const agendamentosFiltrados = agendamentos.filter((item) => {
    if (isAdminGeres && munAgendamentoFiltro !== 'TODOS' && item.usuario?.municipio !== munAgendamentoFiltro) {
      return false;
    }
    if (!termoAgendNorm) return true;
    const nomeNorm = normalizarTexto(item.usuario?.nome || '');
    const cpfLimpo = String(item.usuario?.cpf || '').replace(/\D/g, '');
    const regStr = String(item.numeroRegistro || '');
    const termoDigitos = termoAgendNorm.replace(/\D/g, '');
    return (
      nomeNorm.includes(termoAgendNorm) ||
      (termoDigitos.length > 0 &&
        (cpfLimpo.includes(termoDigitos) || regStr.includes(termoDigitos)))
    );
  });

  // Bloco 1: Cancelamentos individuais filtrados de forma independente (GERES)
  const cancelamentosIndividuaisFiltrados = isAdminGeres
    ? cancelamentos.filter((item) => {
        if (
          filtroEspIndiv !== 'TODAS' &&
          item.especialidade?.sigla?.toUpperCase() !== filtroEspIndiv
        ) {
          return false;
        }
        if (
          filtroMunIndiv !== 'TODOS' &&
          item.usuario?.municipio !== filtroMunIndiv
        ) {
          return false;
        }
        if (filtroEstagioIndiv === 'POS' && !item.canceladoAposConfirmacao) {
          return false;
        }
        if (filtroEstagioIndiv === 'FILA' && item.canceladoAposConfirmacao) {
          return false;
        }
        return true;
      })
    : cancelamentos;

  // Bloco 2: Análise Regional com filtros próprios (Especialidade, Município, Estágio e Ordenação)
  const rankingProcessado = (analiseCancelamentos?.rankingMunicipios || [])
    .map((m: any) => {
      const qtdFiltrada =
        filtroEstagioAnalise === 'POS'
          ? m.cancelamentosPosConfirmacao
          : filtroEstagioAnalise === 'FILA'
          ? m.cancelamentosEmFila
          : m.totalCancelamentos;

      const taxaFiltradaPct =
        m.vagasMensaisRecebidas > 0
          ? Number(((qtdFiltrada / m.vagasMensaisRecebidas) * 100).toFixed(2))
          : 0;

      const temPosConfirmacaoNoRecorte =
        filtroEstagioAnalise === 'FILA'
          ? false
          : m.cancelamentosPosConfirmacao > 0;

      return {
        ...m,
        qtdExibida: qtdFiltrada,
        taxaExibidaPct: taxaFiltradaPct,
        temPosConfirmacaoNoRecorte,
      };
    })
    .filter((m: any) => {
      if (filtroMunAnalise !== 'TODOS' && m.municipio !== filtroMunAnalise) {
        return false;
      }
      if (apenasComCancelamentos && m.qtdExibida === 0) {
        return false;
      }
      return true;
    })
    .sort((a: any, b: any) => {
      if (ordenacaoRanking === 'proporcional') {
        if (b.taxaExibidaPct !== a.taxaExibidaPct) {
          return b.taxaExibidaPct - a.taxaExibidaPct;
        }
        return b.qtdExibida - a.qtdExibida;
      }
      if (b.qtdExibida !== a.qtdExibida) {
        return b.qtdExibida - a.qtdExibida;
      }
      return b.taxaExibidaPct - a.taxaExibidaPct;
    });

  const resumoAnaliseTotalCancel = rankingProcessado.reduce(
    (acc: number, m: any) => acc + m.qtdExibida,
    0
  );
  const resumoAnaliseTotalPos = rankingProcessado.reduce(
    (acc: number, m: any) =>
      acc + (filtroEstagioAnalise === 'FILA' ? 0 : m.cancelamentosPosConfirmacao),
    0
  );
  const resumoAnaliseTotalVagas = rankingProcessado.reduce(
    (acc: number, m: any) => acc + m.vagasMensaisRecebidas,
    0
  );
  const resumoAnaliseTaxaMediaPct =
    resumoAnaliseTotalVagas > 0
      ? Number(((resumoAnaliseTotalCancel / resumoAnaliseTotalVagas) * 100).toFixed(2))
      : 0;

  const municipiosDisponiveisFiltro = (
    analiseCancelamentos?.rankingMunicipios || []
  ).map((m: any) => m.municipio);

  return (
    <div className="min-h-screen bg-[#EFF4FA] flex flex-col">
      {/* Cabeçalho Superior Institucional — estilo pe.gov.br */}
      <div className="w-full sticky top-0 z-30">
        {/* Faixa Azul Marinho */}
        <div className="bg-[#0B2D63] text-white text-[0.82rem] px-6 md:px-10 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold tracking-wide">
              GOVERNO DE PERNAMBUCO <span className="text-[#8AB4F8] mx-1.5">|</span> Secretaria Estadual de Saúde (SES/PE)
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[#DBEAFE]">
              <span>
                {isAdminGeres
                  ? `Central ${usuarioLogado.geres}`
                  : `Unidade Municipal — ${usuarioLogado.municipio}`}
              </span>
              <span className="text-[#60A5FA]">|</span>
              <span>
                Código: <strong className="text-white">{usuarioLogado.codigo}</strong> ({usuarioLogado.geres})
              </span>
            </div>
          </div>
        </div>

        {/* Barra de Navegação Horizontal Branca */}
        <header className="bg-white border-b border-[#CBD5E1] px-6 md:px-10 py-3.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="border-l-4 border-l-[#5AA828] pl-3">
              <div className="font-bold text-[1.25rem] leading-tight text-[#0B2D63]">
                FilaSUS <span className="text-[#1E6FD9]">PE</span>
              </div>
              <div className="text-[0.76rem] text-[#4B5563]">
                {isAdminGeres ? 'Portal da Central Regional' : 'Portal da Unidade Municipal'}
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-6 text-[0.95rem]">
              <button
                onClick={() => setSecaoAtiva('fila')}
                className={`pb-1 transition-colors cursor-pointer ${
                  secaoAtiva === 'fila'
                    ? 'text-[#1351B4] font-bold border-b-2 border-[#5AA828]'
                    : 'text-[#374151] hover:text-[#1351B4] font-medium'
                }`}
              >
                {isAdminGeres ? 'Regulação Regional' : 'Fila da Região'}
              </button>

              <button
                onClick={() => setSecaoAtiva('agendamentos')}
                className={`pb-1 transition-colors cursor-pointer ${
                  secaoAtiva === 'agendamentos'
                    ? 'text-[#1351B4] font-bold border-b-2 border-[#5AA828]'
                    : 'text-[#374151] hover:text-[#1351B4] font-medium'
                }`}
              >
                Agendamentos e Atendimentos
              </button>

              <button
                onClick={() => setSecaoAtiva('cancelamentos')}
                className={`pb-1 transition-colors cursor-pointer ${
                  secaoAtiva === 'cancelamentos'
                    ? 'text-[#1351B4] font-bold border-b-2 border-[#5AA828]'
                    : 'text-[#374151] hover:text-[#1351B4] font-medium'
                }`}
              >
                Histórico de Cancelamentos
              </button>

              <button
                onClick={() => setSecaoAtiva('perfil')}
                className={`pb-1 transition-colors cursor-pointer ${
                  secaoAtiva === 'perfil'
                    ? 'text-[#1351B4] font-bold border-b-2 border-[#5AA828]'
                    : 'text-[#374151] hover:text-[#1351B4] font-medium'
                }`}
              >
                Dados do Perfil
              </button>
            </nav>

            <div>
              <button
                onClick={handleLogout}
                className="bg-[#1351B4] hover:bg-[#0C326F] text-white font-semibold text-[0.88rem] px-5 py-2 rounded-full transition-colors cursor-pointer"
              >
                Encerrar sessão
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Conteúdo Principal em largura total */}
      <main className="flex-1 w-full px-6 md:px-10 py-8">
        <div className="border-b border-[#CBD5E1] pb-4 mb-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h1 className="text-[1.55rem] font-bold text-[#0B2D63]">
              {isAdminGeres
                ? `Central de Regulação Regional — ${usuarioLogado.geres}`
                : `Gestão Municipal de Solicitações — ${usuarioLogado.municipio}`}
            </h1>
            <p className="text-[#4B5563] text-[0.95rem] mt-1">
              {isAdminGeres
                ? `Sede regional: ${usuarioLogado.sede} | Distribuição proporcional: 34% Urgência, 33% Idoso, 33% Regular`
                : `Vinculação regional: ${usuarioLogado.geres} (Sede ${usuarioLogado.sede})`}
            </p>
          </div>
          <div className="text-[0.92rem] text-[#4B5563] font-medium">
            Perfil:{' '}
            <strong className="text-[#0B2D63]">
              {isAdminGeres ? 'Administrador Regional' : 'Atendente Municipal'}
            </strong>
          </div>
        </div>

        {secaoAtiva === 'fila' ? (
          <>
            {/* Inclusão de Solicitação — Disponível para Município e GERES */}
            <section className="bg-white border border-[#CBD5E1] rounded p-5 mb-7">
              <div className="text-[1.02rem] font-bold text-[#0B2D63] border-l-4 border-l-[#5AA828] pl-3 mb-4">
                Incluir Nova Solicitação na Fila
              </div>
              <form
                onSubmit={handleAdicionarSolicitacao}
                className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end text-[0.92rem]"
              >
                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    CPF do Paciente
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={cpfNovo}
                    onChange={(e) => setCpfNovo(e.target.value)}
                    placeholder="Somente números"
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    Município Solicitante
                  </label>
                  {isAdminGeres ? (
                    <select
                      value={municipioNovo}
                      onChange={(e) => setMunicipioNovo(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      {(municipiosGeres.length > 0 ? municipiosGeres : [usuarioLogado.sede]).map(
                        (mun) => (
                          <option key={mun} value={mun}>
                            {mun}
                          </option>
                        )
                      )}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={usuarioLogado.municipio}
                      disabled
                      className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-[#EBF1F8] text-[#4B5563] font-medium cursor-not-allowed"
                    />
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    Especialidade
                  </label>
                  <select
                    value={siglaNova}
                    onChange={(e) => setSiglaNova(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                  >
                    {ESPECIALIDADES.map((esp) => (
                      <option key={esp.sigla} value={esp.sigla}>
                        {esp.nome} ({esp.sigla})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    Prioridade Clínica
                  </label>
                  <select
                    value={prioridadeNova}
                    onChange={(e) =>
                      setPrioridadeNova(
                        e.target.value as 'REGULAR' | 'IDOSO' | 'URGENTE'
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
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
                    className="w-full bg-[#1E6FD9] hover:bg-[#1351B4] disabled:opacity-50 text-white font-semibold py-2 px-4 rounded transition-colors cursor-pointer"
                  >
                    {adicionando ? 'Registrando...' : 'Registrar solicitação'}
                  </button>
                </div>
              </form>
            </section>

            {/* Barra de Controle da Especialidade, Pesquisa Municipal e Aprovação Mensal */}
            <div className="flex flex-col gap-4 mb-5 pb-4 border-b border-[#CBD5E1]">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="text-[0.96rem] font-bold text-[#0B2D63]">
                    Especialidade:
                  </label>
                  <select
                    value={siglaAtiva}
                    onChange={(e) => {
                      setSiglaAtiva(e.target.value);
                      setBuscaPacienteFila('');
                    }}
                    className="px-3.5 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] font-semibold text-[0.95rem] focus:outline-none focus:border-[#1E6FD9]"
                  >
                    {ESPECIALIDADES.map((esp) => (
                      <option key={esp.sigla} value={esp.sigla}>
                        {esp.nome} ({esp.sigla})
                      </option>
                    ))}
                  </select>
                  {isAdminGeres ? (
                    <span className="text-[0.95rem] text-[#4B5563]">
                      Aguardando: <strong className="text-[#0B2D63]">{fila.length}</strong> | Cota regional:{' '}
                      <strong className="text-[#0B2D63]">{vagasMensaisGeres} vagas/mês</strong>
                    </span>
                  ) : (
                    <span className="text-[0.95rem] text-[#4B5563]">
                      Munícipes aguardando: <strong className="text-[#0B2D63]">{fila.length}</strong>
                      {fila[0]?.totalFilaRegional ? (
                        <>
                          {' '}
                          (Fila regional: <strong className="text-[#0B2D63]">{fila[0].totalFilaRegional}</strong>)
                        </>
                      ) : null}{' '}
                      | Cota municipal:{' '}
                      <strong className="text-[#0B2D63]">
                        {fila[0]?.vagasMunicipio || especialidadeSelecionada?.vagasBase || 10} vagas/mês
                      </strong>
                    </span>
                  )}
                </div>

                {isAdminGeres ? (
                  <button
                    onClick={handleExecutarRegulacaoMes}
                    disabled={aprovandoLote || loading || fila.length === 0}
                    className="bg-[#1351B4] hover:bg-[#0C326F] disabled:opacity-50 text-white font-semibold text-[0.92rem] px-5 py-2.5 rounded transition-colors cursor-pointer self-start lg:self-center"
                  >
                    {aprovandoLote
                      ? 'Processando lote...'
                      : `Executar regulação mensal (${vagasLote1Count} vagas no Lote 1)`}
                  </button>
                ) : (
                  <span className="text-[0.9rem] text-[#4B5563] font-medium">
                    Liberação de lotes restrita à Central {usuarioLogado.geres}
                  </span>
                )}
              </div>

              {/* Pesquisa por Nome, CPF ou Registro na Fila (Município e GERES) */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                <label
                  htmlFor="busca-paciente-fila"
                  className="text-[0.92rem] font-semibold text-[#0B2D63] shrink-0"
                >
                  Pesquisar na fila:
                </label>
                <input
                  id="busca-paciente-fila"
                  type="text"
                  value={buscaPacienteFila}
                  onChange={(e) => setBuscaPacienteFila(e.target.value)}
                  placeholder="Digite o nº de registro, nome completo, parte do nome ou CPF..."
                  className="flex-1 max-w-[520px] px-3.5 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] text-[0.93rem] focus:outline-none focus:border-[#1E6FD9]"
                />
                {buscaPacienteFila.trim() !== '' && (
                  <div className="flex items-center gap-3 text-[0.9rem]">
                    <span className="text-[#4B5563]">
                      Encontrados: <strong className="text-[#0B2D63]">{filaExibida.length}</strong> de {fila.length}
                    </span>
                    <a
                      href="#limpar-busca"
                      onClick={(e) => {
                        e.preventDefault();
                        setBuscaPacienteFila('');
                      }}
                      className="text-[#0047AB] hover:text-[#002D72] underline decoration-[#0047AB] font-medium cursor-pointer"
                    >
                      Limpar busca
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Tabela Institucional da Fila Regional */}
            {loading ? (
              <p className="text-[#4B5563] text-[0.98rem] py-5">
                Carregando listagem regional de {especialidadeSelecionada?.nome}...
              </p>
            ) : filaExibida.length === 0 ? (
              <p className="text-[#4B5563] text-[0.98rem] py-5">
                {buscaPacienteFila.trim()
                  ? `Nenhum paciente encontrado para "${buscaPacienteFila}" na fila de ${especialidadeSelecionada?.nome} (${usuarioLogado.geres}).`
                  : `Não há solicitações aguardando em ${especialidadeSelecionada?.nome} na ${usuarioLogado.geres}.`}
              </p>
            ) : (
              <div className="bg-white border border-[#CBD5E1] rounded overflow-x-auto">
                <table className="w-full text-left border-collapse text-[0.94rem]">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#E3EDF9] text-[#0B2D63] text-[0.82rem] uppercase">
                      <th className="py-3.5 px-4 font-bold">Posição</th>
                      <th className="py-3.5 px-4 font-bold">Registro</th>
                      <th className="py-3.5 px-4 font-bold">Paciente</th>
                      <th className="py-3.5 px-4 font-bold">CPF</th>
                      <th className="py-3.5 px-4 font-bold">Município (Cota)</th>
                      <th className="py-3.5 px-4 font-bold">Prioridade</th>
                      <th className="py-3.5 px-4 font-bold">Lote / Previsão</th>
                      <th className="py-3.5 px-4 font-bold text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filaExibida.map((item) => {
                      const entraNoLoteDoMes = item.loteAtendimento === 1;

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#F8FAFC]"
                        >
                          <td className="py-3.5 px-4 font-bold text-[#0B2D63] whitespace-nowrap">
                            {item.posicaoCalculada}º
                            {!isAdminGeres && item.totalFilaRegional ? (
                              <span className="font-normal text-[#6B7280] text-[0.82rem] ml-1">
                                / {item.totalFilaRegional}
                              </span>
                            ) : null}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#0B2D63] whitespace-nowrap">
                            {item.numeroRegistro || '-'}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-[#1F2937]">
                            {item.usuario?.nome}
                          </td>
                          <td className="py-3.5 px-4 text-[#4B5563]">
                            {item.usuario?.cpf}
                          </td>
                          <td className="py-3.5 px-4 text-[#1F2937]">
                            {item.usuario?.municipio}{' '}
                            <span className="text-[#6B7280] text-[0.84rem]">
                              ({item.vagasMunicipio}/mês)
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`font-semibold ${
                                item.prioridade === 'URGENTE'
                                  ? 'text-[#B91C1C]'
                                  : item.prioridade === 'IDOSO'
                                  ? 'text-[#9A5B00]'
                                  : 'text-[#374151] font-normal'
                              }`}
                            >
                              {item.prioridade === 'URGENTE'
                                ? 'Urgência'
                                : item.prioridade === 'IDOSO'
                                ? 'Idoso (60+)'
                                : 'Regular'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#374151]">
                            {entraNoLoteDoMes ? (
                              <strong className="text-[#1351B4]">
                                Lote 1 — {item.textoPrevisao}
                              </strong>
                            ) : (
                              <span>
                                Lote {item.loteAtendimento} ({item.textoPrevisao})
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={`#cancelar-${item.id}`}
                              onClick={(e) => {
                                e.preventDefault();
                                setMotivoCancelamentoMun('');
                                setErroCancelamentoMun('');
                                setItemParaCancelar(item);
                              }}
                              className="text-[#B91C1C] hover:text-[#7F1D1D] underline decoration-[#B91C1C] font-medium text-[0.92rem] cursor-pointer"
                            >
                              Cancelar
                            </a>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : secaoAtiva === 'agendamentos' ? (
          /* Consulta de Agendamentos Regulados (VEZ) e Atendimentos Realizados (CONCLUIDO) */
          <section className="bg-white border border-[#CBD5E1] rounded p-5">
            <div className="border-b border-[#E2E8F0] pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#5AA828] pl-3">
                  {statusAgendamentoFiltro === 'VEZ'
                    ? `Agendamentos Regulados — Aguardando Data (${agendamentosFiltrados.length})`
                    : `Atendimentos Realizados / Encerrados Recentes (${agendamentosFiltrados.length})`}
                </h2>
                <p className="text-[0.9rem] text-[#4B5563] mt-1">
                  {isAdminGeres
                    ? `Escopo regional (${usuarioLogado.geres}): consulte detalhes de agendamentos liberados ou atendimentos recentes.`
                    : `Escopo municipal (${usuarioLogado.municipio}): consulte detalhes para informar ao paciente ou cancelar mediante solicitação.`}
                </p>
              </div>

              <div className="flex items-center gap-2 text-[0.88rem]">
                <button
                  type="button"
                  onClick={() => setStatusAgendamentoFiltro('VEZ')}
                  className={`px-3.5 py-2 rounded font-semibold border transition-colors cursor-pointer ${
                    statusAgendamentoFiltro === 'VEZ'
                      ? 'bg-[#1351B4] text-white border-[#1351B4]'
                      : 'bg-white text-[#374151] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                  }`}
                >
                  Aguardando data
                </button>
                <button
                  type="button"
                  onClick={() => setStatusAgendamentoFiltro('CONCLUIDO')}
                  className={`px-3.5 py-2 rounded font-semibold border transition-colors cursor-pointer ${
                    statusAgendamentoFiltro === 'CONCLUIDO'
                      ? 'bg-[#1351B4] text-white border-[#1351B4]'
                      : 'bg-white text-[#374151] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                  }`}
                >
                  Atendimentos realizados
                </button>
              </div>
            </div>

            {/* Filtros reativos */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-5 text-[0.9rem]">
              <div className={isAdminGeres ? 'sm:col-span-2' : 'sm:col-span-3'}>
                <label className="block font-semibold text-[#374151] mb-1">
                  Pesquisar por Registro, Nome ou CPF
                </label>
                <input
                  type="text"
                  value={buscaAgendamento}
                  onChange={(e) => setBuscaAgendamento(e.target.value)}
                  placeholder="Ex.: 200000001, nome do paciente ou CPF..."
                  className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#374151] mb-1">
                  Especialidade
                </label>
                <select
                  value={siglaAgendamentoFiltro}
                  onChange={(e) => setSiglaAgendamentoFiltro(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                >
                  <option value="TODAS">Todas as especialidades</option>
                  {ESPECIALIDADES.map((esp) => (
                    <option key={esp.sigla} value={esp.sigla}>
                      {esp.nome} ({esp.sigla})
                    </option>
                  ))}
                </select>
              </div>

              {isAdminGeres && (
                <div>
                  <label className="block font-semibold text-[#374151] mb-1">
                    Município
                  </label>
                  <select
                    value={munAgendamentoFiltro}
                    onChange={(e) => setMunAgendamentoFiltro(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                  >
                    <option value="TODOS">Todos da {usuarioLogado.geres}</option>
                    {municipiosGeres.map((mun) => (
                      <option key={mun} value={mun}>
                        {mun}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {loadingAgendamentos ? (
              <p className="text-[#4B5563] text-[0.96rem] py-5">
                Carregando registros de atendimento...
              </p>
            ) : agendamentosFiltrados.length === 0 ? (
              <p className="text-[#4B5563] text-[0.96rem] py-5 border-t border-[#E2E8F0]">
                {statusAgendamentoFiltro === 'VEZ'
                  ? 'Nenhum agendamento regulado aguardando data encontrado para os filtros aplicados.'
                  : 'Nenhum atendimento realizado/encerrado encontrado para os filtros aplicados.'}
              </p>
            ) : (
              <div className="border border-[#CBD5E1] rounded overflow-x-auto">
                <table className="w-full text-left border-collapse text-[0.93rem]">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#E3EDF9] text-[#0B2D63] text-[0.82rem] uppercase">
                      <th className="py-3.5 px-4 font-bold">Registro</th>
                      <th className="py-3.5 px-4 font-bold">Paciente</th>
                      <th className="py-3.5 px-4 font-bold">CPF</th>
                      {isAdminGeres && <th className="py-3.5 px-4 font-bold">Município</th>}
                      <th className="py-3.5 px-4 font-bold">Especialidade</th>
                      <th className="py-3.5 px-4 font-bold">Data / Hora e Local</th>
                      <th className="py-3.5 px-4 font-bold">Situação</th>
                      {statusAgendamentoFiltro === 'VEZ' && (
                        <th className="py-3.5 px-4 font-bold text-right">Ação</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {agendamentosFiltrados.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 px-4 font-semibold text-[#0B2D63] whitespace-nowrap">
                          {item.numeroRegistro || '-'}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#1F2937]">
                          {item.usuario?.nome}
                        </td>
                        <td className="py-3.5 px-4 text-[#4B5563] whitespace-nowrap">
                          {item.usuario?.cpf}
                        </td>
                        {isAdminGeres && (
                          <td className="py-3.5 px-4 text-[#1F2937]">
                            {item.usuario?.municipio}
                          </td>
                        )}
                        <td className="py-3.5 px-4 text-[#1F2937]">
                          {item.especialidade?.nome} ({item.especialidade?.sigla})
                        </td>
                        <td className="py-3.5 px-4 text-[#374151]">
                          {item.atendimento ? (
                            <div>
                              <div>
                                <strong>{item.atendimento.dataAgendada}</strong> às{' '}
                                <strong>{item.atendimento.horaAgendada}</strong>
                              </div>
                              <div className="text-[0.83rem] text-[#6B7280]">
                                {item.atendimento.local} — {item.atendimento.medico}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#6B7280]">A definir</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {statusAgendamentoFiltro === 'VEZ' ? (
                            item.presencaConfirmada ? (
                              <span className="font-semibold text-[#1351B4]">
                                Presença confirmada
                              </span>
                            ) : (
                              <span className="font-semibold text-[#1E6B34]">
                                Confirmação pendente
                              </span>
                            )
                          ) : item.atendimento?.realizado ? (
                            <span className="font-semibold text-[#1E6B34]">
                              Atendimento concluído
                            </span>
                          ) : (
                            <span className="text-[#4B5563] font-medium">
                              Data encerrada
                            </span>
                          )}
                        </td>
                        {statusAgendamentoFiltro === 'VEZ' && (
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={`#cancelar-agend-${item.id}`}
                              onClick={(e) => {
                                e.preventDefault();
                                setMotivoCancelamentoMun('');
                                setErroCancelamentoMun('');
                                setItemParaCancelar(item);
                              }}
                              className="text-[#B91C1C] hover:text-[#7F1D1D] underline decoration-[#B91C1C] font-medium text-[0.92rem] cursor-pointer"
                            >
                              Cancelar
                            </a>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : secaoAtiva === 'cancelamentos' ? (
          /* Histórico de Cancelamentos: 1º Registros Individuais -> 2º Análise Regional (GERES) */
          <section className="space-y-8">
            {/* BLOCO 1: Listagem Detalhada dos Registros Individuais de Cancelamento */}
            <div className="bg-white border border-[#CBD5E1] rounded p-5">
              <div className="border-b border-[#E2E8F0] pb-4 mb-4">
                <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#1E6FD9] pl-3">
                  Registros Individuais de Cancelamento ({cancelamentosIndividuaisFiltrados.length})
                </h2>
                <p className="text-[0.9rem] text-[#4B5563] mt-1">
                  {isAdminGeres
                    ? `Escopo regional: registros individuais das cidades integrantes da ${usuarioLogado.geres}.`
                    : `Escopo municipal: solicitações canceladas originadas em ${usuarioLogado.municipio}.`}
                </p>
              </div>

              {/* Filtros próprios dos Registros Individuais (GERES) */}
              {isAdminGeres && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5 text-[0.9rem]">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Filtrar por Especialidade
                    </label>
                    <select
                      value={filtroEspIndiv}
                      onChange={(e) => setFiltroEspIndiv(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="TODAS">Todas as especialidades</option>
                      {ESPECIALIDADES.map((esp) => (
                        <option key={esp.sigla} value={esp.sigla}>
                          {esp.nome} ({esp.sigla})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Filtrar Detalhes por Município
                    </label>
                    <select
                      value={filtroMunIndiv}
                      onChange={(e) => setFiltroMunIndiv(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="TODOS">Todos os municípios da regional</option>
                      {municipiosDisponiveisFiltro.map((mun: string) => (
                        <option key={mun} value={mun}>
                          {mun}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Filtrar Detalhes por Estágio
                    </label>
                    <select
                      value={filtroEstagioIndiv}
                      onChange={(e) =>
                        setFiltroEstagioIndiv(
                          e.target.value as 'TODOS' | 'POS' | 'FILA'
                        )
                      }
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="TODOS">Todos os estágios</option>
                      <option value="POS">Apenas após confirmação de presença</option>
                      <option value="FILA">Apenas em fila de espera</option>
                    </select>
                  </div>
                </div>
              )}

              {loadingCancelamentos ? (
                <p className="text-[#4B5563] text-[0.96rem] py-4">
                  Carregando registros de auditoria...
                </p>
              ) : cancelamentosIndividuaisFiltrados.length === 0 ? (
                <p className="text-[#4B5563] text-[0.96rem] py-4 border-t border-[#E2E8F0]">
                  Nenhum registro de cancelamento localizado para os filtros aplicados.
                </p>
              ) : (
                <div className="border border-[#CBD5E1] rounded overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[0.94rem]">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#E3EDF9] text-[#0B2D63] text-[0.82rem] uppercase">
                        <th className="py-3.5 px-4 font-bold">Registro</th>
                        <th className="py-3.5 px-4 font-bold">Paciente</th>
                        <th className="py-3.5 px-4 font-bold">CPF</th>
                        <th className="py-3.5 px-4 font-bold">Especialidade</th>
                        <th className="py-3.5 px-4 font-bold">Município</th>
                        <th className="py-3.5 px-4 font-bold">Estágio do Cancelamento</th>
                        <th className="py-3.5 px-4 font-bold">Data/Hora</th>
                        <th className="py-3.5 px-4 font-bold">Justificativa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {cancelamentosIndividuaisFiltrados.map((item) => {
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
                          <tr key={item.id} className="hover:bg-[#F8FAFC]">
                            <td className="py-3.5 px-4 font-semibold text-[#0B2D63] whitespace-nowrap">
                              {item.numeroRegistro || '-'}
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-[#1F2937]">
                              {item.usuario?.nome}
                            </td>
                            <td className="py-3.5 px-4 text-[#4B5563]">
                              {item.usuario?.cpf}
                            </td>
                            <td className="py-3.5 px-4 text-[#1F2937]">
                              {item.especialidade?.nome} ({item.especialidade?.sigla})
                            </td>
                            <td className="py-3.5 px-4 text-[#1F2937]">
                              {item.usuario?.municipio}
                            </td>
                            <td className="py-3.5 px-4">
                              {item.canceladoAposConfirmacao ? (
                                <span className="font-semibold text-[#9A5B00]">
                                  Após confirmação de presença
                                  {item.dataAgendadaExame
                                    ? ` (${item.dataAgendadaExame})`
                                    : ''}
                                </span>
                              ) : (
                                <span className="text-[#4B5563]">
                                  Em fila de espera
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-[#4B5563] whitespace-nowrap">
                              {dataFormatada}
                            </td>
                            <td className="py-3.5 px-4 text-[#1F2937]">
                              {item.motivoCancelamento || 'Não informado'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* BLOCO 2: Painel Analítico por Município (Exclusivo para Contas de GERES) */}
            {isAdminGeres && (
              <div className="bg-white border border-[#CBD5E1] rounded p-5">
                <div className="border-b border-[#E2E8F0] pb-4 mb-4">
                  <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#5AA828] pl-3">
                    Análise Regional de Cancelamentos por Município ({usuarioLogado.geres})
                  </h2>
                  <p className="text-[0.9rem] text-[#4B5563] mt-1">
                    Comparativo absoluto e proporcional à cota mensal de vagas recebida por cada cidade da regional.
                  </p>
                </div>

                {/* Filtros próprios da Tabela de Análise Regional (atualizam automaticamente) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-[0.9rem]">
                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Escopo da Especialidade
                    </label>
                    <select
                      value={filtroEspAnalise}
                      onChange={(e) => setFiltroEspAnalise(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="TODAS">Geral (Todas as especialidades)</option>
                      {ESPECIALIDADES.map((esp) => (
                        <option key={esp.sigla} value={esp.sigla}>
                          {esp.nome} ({esp.sigla})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Ordenar Ranking por
                    </label>
                    <select
                      value={ordenacaoRanking}
                      onChange={(e) =>
                        setOrdenacaoRanking(
                          e.target.value as 'absoluto' | 'proporcional'
                        )
                      }
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="absoluto">Maior número total de cancelamentos</option>
                      <option value="proporcional">
                        Maior taxa proporcional às vagas (%)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Filtrar Análise por Município
                    </label>
                    <select
                      value={filtroMunAnalise}
                      onChange={(e) => setFiltroMunAnalise(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="TODOS">Todos os municípios da regional</option>
                      {municipiosDisponiveisFiltro.map((mun: string) => (
                        <option key={mun} value={mun}>
                          {mun}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#374151] mb-1">
                      Filtrar Análise por Estágio
                    </label>
                    <select
                      value={filtroEstagioAnalise}
                      onChange={(e) =>
                        setFiltroEstagioAnalise(
                          e.target.value as 'TODOS' | 'POS' | 'FILA'
                        )
                      }
                      className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                    >
                      <option value="TODOS">Todos os estágios</option>
                      <option value="POS">Apenas após confirmação de presença</option>
                      <option value="FILA">Apenas em fila de espera</option>
                    </select>
                  </div>
                </div>

                {/* Resumo consolidado do recorte filtrado */}
                {analiseCancelamentos && (
                  <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-t border-b border-[#E2E8F0] mb-4 text-[0.92rem] text-[#374151]">
                    <div>
                      Total de cancelamentos:{' '}
                      <strong className="text-[#0B2D63]">
                        {resumoAnaliseTotalCancel}
                      </strong>{' '}
                      | Pós-confirmação:{' '}
                      <strong className="text-[#9A5B00]">
                        {resumoAnaliseTotalPos}
                      </strong>{' '}
                      | Cota mensal analisada:{' '}
                      <strong className="text-[#0B2D63]">
                        {resumoAnaliseTotalVagas} vagas
                      </strong>{' '}
                      | Taxa proporcional no recorte:{' '}
                      <strong className="text-[#1351B4]">
                        {resumoAnaliseTaxaMediaPct.toFixed(2).replace('.', ',')}%
                      </strong>
                    </div>

                    <label className="inline-flex items-center gap-2 text-[0.88rem] text-[#374151] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={apenasComCancelamentos}
                        onChange={(e) => setApenasComCancelamentos(e.target.checked)}
                        className="accent-[#1351B4]"
                      />
                      Ocultar cidades sem cancelamentos
                    </label>
                  </div>
                )}

                {/* Tabela de Ranking Municipal (Absoluto e Proporcional) */}
                {loadingAnalise ? (
                  <p className="text-[#4B5563] text-[0.94rem] py-3">
                    Calculando indicadores municipais...
                  </p>
                ) : rankingProcessado.length === 0 ? (
                  <p className="text-[#4B5563] text-[0.94rem] py-3">
                    Nenhum município encontrado para os filtros aplicados na análise regional.
                  </p>
                ) : (
                  <div className="overflow-x-auto border border-[#CBD5E1] rounded">
                    <table className="w-full text-left border-collapse text-[0.92rem]">
                      <thead>
                        <tr className="border-b border-[#CBD5E1] bg-[#E3EDF9] text-[#0B2D63] text-[0.8rem] uppercase">
                          <th className="py-3 px-3.5 font-bold">#</th>
                          <th className="py-3 px-3.5 font-bold">Município</th>
                          <th className="py-3 px-3.5 font-bold">Vagas Mensais Recebidas</th>
                          <th className="py-3 px-3.5 font-bold">Cancelamentos</th>
                          <th className="py-3 px-3.5 font-bold">Pós-Confirmação</th>
                          <th className="py-3 px-3.5 font-bold">Taxa Proporcional às Vagas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {rankingProcessado.map((mun: any, idx: number) => (
                          <tr key={mun.municipio} className="hover:bg-[#F8FAFC]">
                            <td className="py-3 px-3.5 font-bold text-[#0B2D63]">
                              {idx + 1}º
                            </td>
                            <td className="py-3 px-3.5 font-semibold text-[#1F2937]">
                              {mun.municipio}
                            </td>
                            <td className="py-3 px-3.5 text-[#374151]">
                              {mun.vagasMensaisRecebidas} vagas/mês
                            </td>
                            <td className="py-3 px-3.5 font-bold text-[#0B2D63]">
                              {mun.qtdExibida}
                            </td>
                            <td className="py-3 px-3.5">
                              <span
                                className={
                                  mun.temPosConfirmacaoNoRecorte
                                    ? 'font-semibold text-[#9A5B00]'
                                    : 'text-[#6B7280]'
                                }
                              >
                                {mun.temPosConfirmacaoNoRecorte ? 'Sim' : 'Não'}
                              </span>
                            </td>
                            <td className="py-3 px-3.5">
                              <span
                                className={
                                  mun.taxaExibidaPct > 0
                                    ? 'font-bold text-[#1351B4]'
                                    : 'text-[#6B7280]'
                                }
                              >
                                {mun.taxaExibidaPct.toFixed(2).replace('.', ',')}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        ) : (
          /* Dados do Perfil Institucional + Alteração Visual de Senha */
          <section className="space-y-7">
            <div>
              <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#5AA828] pl-3 mb-3.5">
                Dados Institucionais da Conta
              </h2>

              <div className="bg-white border border-[#CBD5E1] rounded divide-y divide-[#E2E8F0] text-[0.98rem]">
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-[#4B5563] font-medium">Identificação da unidade</span>
                  <span className="font-semibold text-[#1F2937]">{usuarioLogado.nome}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-[#4B5563] font-medium">Código institucional</span>
                  <span className="font-semibold text-[#0B2D63]">{usuarioLogado.codigo}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-[#4B5563] font-medium">Perfil de acesso</span>
                  <span className="font-semibold text-[#1F2937]">
                    {isAdminGeres
                      ? 'Administrador Regional (Central GERES)'
                      : 'Atendente Municipal (Unidade Solicitante)'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-[#4B5563] font-medium">Regional de Saúde</span>
                  <span className="font-semibold text-[#1F2937]">
                    {usuarioLogado.geres} — Sede {usuarioLogado.sede}
                  </span>
                </div>
                {!isAdminGeres && usuarioLogado.municipio && (
                  <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                    <span className="text-[#4B5563] font-medium">Município vinculado</span>
                    <span className="font-semibold text-[#1F2937]">
                      {usuarioLogado.municipio} — PE
                      {usuarioLogado.populacao
                        ? ` (População est.: ${Number(usuarioLogado.populacao).toLocaleString('pt-BR')} hab.)`
                        : ''}
                    </span>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row sm:justify-between py-3.5 px-5 gap-1">
                  <span className="text-[#4B5563] font-medium">Competências habilitadas</span>
                  <span className="font-semibold text-[#1F2937] sm:text-right">
                    {isAdminGeres
                      ? 'Inclusão regional, regulação mensal em lote, consulta de agendamentos/realizados, cancelamento assistido e auditoria analítica regional'
                      : 'Inclusão e cancelamento assistido, pesquisa na fila regional, consulta de agendamentos/realizados e auditoria municipal'}
                  </span>
                </div>
              </div>
            </div>

            {/* Alteração de Senha de Acesso (Visual) */}
            <div className="bg-white border border-[#CBD5E1] rounded p-6">
              <h2 className="text-[1.08rem] font-bold text-[#0B2D63] border-l-4 border-l-[#1E6FD9] pl-3 mb-1.5">
                Alterar Senha de Acesso
              </h2>
              <p className="text-[#4B5563] text-[0.92rem] mb-4">
                Atualize a credencial institucional vinculada ao código <strong>{usuarioLogado.codigo}</strong>.
              </p>

              <form
                onSubmit={handleAlterarSenha}
                className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end text-[0.92rem]"
              >
                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    Senha atual
                  </label>
                  <input
                    type="password"
                    value={senhaAtual}
                    onChange={(e) => setSenhaAtual(e.target.value)}
                    placeholder="Informe a senha atual"
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    Nova senha
                  </label>
                  <input
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder="Digite a nova senha"
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#374151] mb-1.5">
                    Confirmar nova senha
                  </label>
                  <input
                    type="password"
                    value={confirmarNovaSenha}
                    onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full px-3 py-2 rounded border border-[#94A3B8] bg-white text-[#1F2937] focus:outline-none focus:border-[#1E6FD9]"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full bg-[#1E6FD9] hover:bg-[#1351B4] text-white font-semibold py-2 px-4 rounded transition-colors cursor-pointer"
                  >
                    Alterar senha
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}
      </main>

      {/* Modal Acessível de Cancelamento Assistido (Município e GERES) */}
      {itemParaCancelar && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!cancelandoMun) setItemParaCancelar(null);
          }}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white border border-[#CBD5E1] border-t-4 border-t-[#B91C1C] rounded max-w-[500px] w-full p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-4 mb-2 border-b border-[#E2E8F0] pb-2">
              <h3 className="text-[1.06rem] font-bold text-[#0B2D63]">
                Cancelar Solicitação —{' '}
                {itemParaCancelar.especialidade?.nome || especialidadeSelecionada?.nome}
              </h3>
              <button
                type="button"
                disabled={cancelandoMun}
                onClick={() => setItemParaCancelar(null)}
                aria-label="Fechar janela"
                className="text-[#4B5563] hover:text-[#0B2D63] text-[0.9rem] font-bold px-2 py-0.5 border border-[#CBD5E1] rounded bg-[#F8FAFC] cursor-pointer"
              >
                X
              </button>
            </div>

            <p className="text-[#374151] text-[0.92rem] my-3">
              {itemParaCancelar.numeroRegistro ? (
                <>
                  Registro: <strong>{itemParaCancelar.numeroRegistro}</strong> |{' '}
                </>
              ) : null}
              Paciente: <strong>{itemParaCancelar.usuario?.nome}</strong> (CPF:{' '}
              <strong>{itemParaCancelar.usuario?.cpf}</strong>)
              {itemParaCancelar.atendimento ? (
                <>
                  {' '}
                  — Agendado para{' '}
                  <strong>{itemParaCancelar.atendimento.dataAgendada}</strong> às{' '}
                  <strong>{itemParaCancelar.atendimento.horaAgendada}</strong>
                </>
              ) : itemParaCancelar.posicaoCalculada ? (
                <>
                  {' '}
                  — Posição: <strong>{itemParaCancelar.posicaoCalculada}º</strong>
                </>
              ) : null}
            </p>

            {erroCancelamentoMun && (
              <p className="text-[#B91C1C] border-l-4 border-l-[#B91C1C] pl-3 py-1 text-[0.88rem] mb-3 font-semibold">
                {erroCancelamentoMun}
              </p>
            )}

            <form onSubmit={handleConfirmarCancelamentoMunicipal}>
              <label
                htmlFor="motivo-cancelamento-municipal"
                className="block text-[0.88rem] font-semibold text-[#1F2937] mb-1.5"
              >
                Justificativa do cancelamento (obrigatória)
              </label>
              <textarea
                id="motivo-cancelamento-municipal"
                rows={3}
                value={motivoCancelamentoMun}
                onChange={(e) => setMotivoCancelamentoMun(e.target.value)}
                placeholder="Ex.: Paciente compareceu à UBS informando que realizou o exame pela rede particular..."
                className="w-full px-3.5 py-2.5 rounded border border-[#94A3B8] bg-white text-[#1F2937] text-[0.92rem] focus:outline-none focus:border-[#1E6FD9] mb-4"
                required
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setItemParaCancelar(null)}
                  disabled={cancelandoMun}
                  className="px-4 py-2 rounded font-medium text-[0.9rem] text-[#374151] border border-[#CBD5E1] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={cancelandoMun}
                  className="bg-[#B91C1C] hover:opacity-90 disabled:opacity-50 text-white font-semibold text-[0.9rem] px-4 py-2 rounded transition-opacity cursor-pointer"
                >
                  {cancelandoMun ? 'Registrando...' : 'Confirmar cancelamento'}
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
        detalhesLista={avisoModal.detalhesLista}
        tipo={avisoModal.tipo}
        onFechar={() => setAvisoModal((prev) => ({ ...prev, aberto: false }))}
      />
    </div>
  );
}
