# CONTEXTO DO PROJETO: FilaSUS PE (TCC — Bacharelado em Sistemas de Informação / UFRPE)

## 1. Visão Geral do Sistema
O **FilaSUS PE** é um protótipo de sistema web para gestão regionalizada, transparência e previsibilidade de filas de encaminhamento no Sistema Único de Saúde (SUS) em Pernambuco.

A plataforma permite que o cidadão acompanhe pelo navegador sua posição individual na fila regional, visualize estimativas qualitativas de espera por lote mensal, confirme presença em consultas liberadas pela regulação e solicite cancelamento mediante justificativa. Do lado da gestão pública, o sistema oferece painéis segregados por perfil para **Unidades Municipais** e **Centrais Regionais (GERES)**, abrangendo os 185 municípios e as 12 Gerências Regionais de Saúde (GERES) de Pernambuco.

---

## 2. Stack Tecnológica Implementada
- **Backend:** Node.js, TypeScript, Express (v5), Prisma ORM (v6), JSON Web Token (JWT) e CORS.
- **Banco de Dados:** PostgreSQL hospedado em nuvem (Neon), com chaves primárias em UUID e filtragem regional diretamente em SQL.
- **Frontend:** React (v19), TypeScript, Vite (v8), React Router (v7), Axios e Tailwind CSS (v3).
- **Base Sintética:** Faker.js (`pt-BR`) integrado ao script de seed em lotes transacionais (*chunks* de 4.000 usuários e 5.000 solicitações).

*(Nota: A integração transacional com APIs de WhatsApp prevista inicialmente foi substituída pela confirmação direta no portal web, mantendo o WhatsApp apenas como canal estático de orientação na página de Canais de Atendimento.)*

---

## 3. Arquitetura de Pastas
- `/backend`: API REST, controllers, rotas, motor de regulação demográfica estadual (`regulacaoPE.ts`), schema Prisma e script de povoamento sintético (`seed.ts`).
- `/frontend`: Aplicação SPA em React com páginas institucionais para Cidadão (`Login`, `Dashboard`, `Fila`, `Perfil`, `Faq`, `Contato`), painel operacional municipal/regional (`PainelAtendente`) e componente modal acessível (`ModalAviso`).

---

## 4. Regras de Negócio e Funcionalidades Implementadas

1. **Especialidades e Cotas-Base (9 Especialidades):**
   Calibradas a partir de levantamento junto à regulação municipal de **Lagoa do Itaenga — PE** (população de referência: 20.000 habitantes, II GERES):
   - Ortopedia (`ORT`: 80), Oftalmologia (`OFT`: 30), Dermatologia (`DER`: 10), Ginecologia (`GIN`: 10), Pediatria (`PED`: 10), Psiquiatria (`PSI`: 10), Cardiologia (`CAR`: 8), Neurologia (`NEU`: 5) e Urologia (`URO`: 5).
2. **Alocação Demográfica Proporcional (12 GERES / 185 Municípios):**
   - Cota municipal: `V_m = max(1, round((populacao / 20000) * vagasBase))`.
   - Distribuição municipal por ciclo mensal (lote): **34% Urgência Clínica**, **33% Prioridade Legal (Idoso 60+)** e **33% Fila Regular**, com repasse automático de vagas ociosas primeiro dentro do próprio município e, persistindo sobra, entre municípios da mesma GERES.
3. **Estimativa Qualitativa por Lote:**
   - **Lote 1 (Urgência):** `"1 semana (Encaixe imediato)"`.
   - **Lote 1 (Idoso/Regular):** `"Aguardando próxima regulação"` (posição segura) ou `"Possível entrada na próxima regulação"` (última vaga da faixa).
   - **Lote 2+:** `"~N semanas"` (urgências) ou `"~N meses"` (idosos/regulares).
4. **Segregação Funcional de Perfis (Modelo Conceitual RBAC):**
   - **Cidadão (CPF):** Acompanha suas solicitações, confirma comparecimento (transicionando o aviso para *Aguardando data do atendimento*) e pode cancelar protocolos mediante justificativa.
   - **Atendente Municipal (códigos 1001–1185):** Único perfil habilitado a incluir novas solicitações (travadas ao próprio município), acompanha a fila da GERES e audita cancelamentos municipais.
   - **Administrador Regional / GERES (códigos 9001–9012):** Visão regional consolidada, permissão exclusiva para executar a regulação mensal em lote (promovendo o Lote 1 para `VEZ` e criando o registro em `Atendimento`) e auditoria completa de cancelamentos da GERES.
   - Ambos os perfis institucionais dispõem da aba **Dados do Perfil** com visualização dos dados da unidade e interface demonstrativa de alteração de senha.
   - *(Por tratar-se de protótipo acadêmico, a autenticação institucional opera em modo simulado, aceitando qualquer senha para os códigos válidos, sem middleware criptográfico por rota nem integração Gov.br.)*
5. **Privacidade (Minimização de Dados — LGPD) e Auditoria de Cancelamentos:**
   - Na visão do cidadão, tanto a tela quanto a resposta JSON da API retornam apenas os registros do próprio usuário (sem expor nomes, CPFs ou prioridades de terceiros, nem o quantitativo bruto de vagas mensais).
   - O histórico de cancelamentos diferencia explicitamente desistências ocorridas na **fila de espera** daquelas efetuadas **após confirmação de presença**.

---

## 5. Identidade Visual e Acessibilidade
- **Padrão Institucional Formal:** Tipografia única sem serifa (`Inter`), layout *widescreen* sem áreas ociosas laterais, tabelas enxutas, ausência total de ícones ou emojis decorativos e linguagem administrativa formal.
- **Acessibilidade (ARIA):** Todos os diálogos bloqueantes nativos do navegador (`window.alert`) foram removidos e substituídos por janelas modais centralizadas (`role="dialog"`, `aria-modal="true"`), com botão `X` superior direito, fechamento por clique externo e exibição condicionada à conclusão total das requisições assíncronas.

---

## 6. Base Sintética de Validação (Seed Atual)
- **40.003 pacientes** e **100.009 solicitações** distribuídas nas 12 GERES e 9 especialidades (2 a 3 especialidades por paciente dinâmico).
- **Credenciais de Demonstração (II GERES — Limoeiro / Lagoa do Itaenga / Carpina):**
  - **Paciente Demo (4 estágios reais simultâneos):** CPF `11111111111` (João Mendes da Silva — Limoeiro: `ORT` agendada, `OFT` Lote 1, `DER` Lote 2 / `~2 meses`, `NEU` Lote 6 / `~6 meses`).
  - **Outros Pacientes (II GERES):** CPF `22222222222` (Maria — Idosa, Lagoa do Itaenga, com cancelamento pós-confirmação em `GIN`) e CPF `33333333333` (Carlos — Carpina).
  - **Atendente Municipal:** `1039` (Lagoa do Itaenga), `1023` (Carpina), `1001` (Recife) + qualquer senha.
  - **Administrador Regional (GERES):** `9002` (II GERES — Limoeiro), `9001` (I GERES — Recife) + qualquer senha.
