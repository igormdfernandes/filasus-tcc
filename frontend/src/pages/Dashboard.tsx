import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export function Dashboard() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [filas, setFilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('@FilaSUS:user');
    if (!userStr) {
      navigate('/');
      return;
    }
    const user = JSON.parse(userStr);
    setUserName(user.nome.split(' ')[0]);

    // Busca a posição real do paciente puxando do backend
    const fetchMinhasFilas = async () => {
      try {
        const response = await api.get('/fila/paciente/' + user.cpf);
        setFilas(response.data);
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

  return (
    <div className="min-h-screen bg-bg font-body flex flex-col md:flex-row">
      {/* Sidebar Lateral */}
      <aside className="w-full md:w-[238px] bg-primary-dark text-[#EAF2F0] flex flex-col p-6 sticky top-0 h-auto md:h-screen shrink-0">
        <div className="font-display italic font-semibold text-[1.6rem] text-white mb-1 px-2">FilaSUS</div>
        <span className="text-[#9FC6C1] text-[0.8rem] px-2 block mb-8">Fila pública de saúde</span>
        
        <div className="mt-auto pt-4 border-t border-white/10 hidden md:block">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-[0.98rem] font-bold w-full text-left hover:bg-white/10 rounded-lg transition-colors"
          >
            <span className="text-[1.05em] w-6 text-center">⏻</span> Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo Central */}
      <main className="flex-1 p-6 md:px-11 md:py-10 max-w-[900px]">
        <div className="mb-8">
          <h1 className="text-[1.7rem] font-display font-semibold text-ink mb-1">
            Olá, {userName} 👋
          </h1>
          <p className="text-ink-soft text-[1.02rem]">
            Aqui está um resumo do seu acompanhamento no FilaSUS.
          </p>
        </div>

        {/* Linha de Indicadores */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex-1 min-w-[170px] bg-surface rounded-[14px] shadow-sm p-5 border border-border/50">
            <div className="font-display text-[2.1rem] text-primary font-semibold leading-none">
              {loading ? '-' : filas.length}
            </div>
            <div className="text-ink-soft text-[0.92rem] mt-1">Encaminhamentos em acompanhamento</div>
          </div>
        </div>

        {/* Lista Real Dinâmica */}
        <h2 className="text-xl font-display font-semibold text-ink mb-4">Minhas filas</h2>
        
        {loading ? (
          <div className="text-ink-soft font-medium animate-pulse">Consultando bases de saúde. Aguarde...</div>
        ) : filas.length === 0 ? (
          <div className="bg-surface border-[1.5px] border-dashed border-border rounded-[14px] p-10 text-center text-ink-soft">
            Você não está aguardando nenhum encaminhamento no momento.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filas.map((fila) => (
              <div 
                key={fila.id} 
                className="flex items-center gap-4 bg-surface border-[1.5px] border-border rounded-[14px] p-4 w-full"
              >
                <div className="w-[46px] h-[46px] rounded-full bg-primary-soft text-primary-dark flex items-center justify-center font-bold text-[0.86rem] shrink-0">
                  {fila.especialidade.sigla}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[1.02rem] text-ink">{fila.especialidade.nome}</div>
                  <div className="text-[0.85rem] text-ink-soft mt-0.5">
                    {fila.posicaoCalculada}ª posição de {fila.total}
                  </div>
                </div>
                <div>
                  <span className={`text-[0.78rem] font-bold px-[0.7em] py-[0.3em] rounded-full whitespace-nowrap ${
                    fila.prioridade === 'IDOSO' ? 'bg-warning-soft text-warning' : 
                    fila.prioridade === 'URGENTE' ? 'bg-urgent-soft text-urgent' :
                    'bg-primary-soft text-primary-dark'
                  }`}>
                    {fila.prioridade === 'IDOSO' ? 'Prioridade — Idoso (60+)' : 
                     fila.prioridade === 'URGENTE' ? 'Urgência clínica' : 'Fila regular'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
