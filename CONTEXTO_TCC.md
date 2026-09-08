\# CONTEXTO DO PROJETO: FilaSUS (TCC Sistemas de Informação)



\## 1. Visão Geral do Sistema

O \*\*FilaSUS\*\* é um sistema de gestão e previsibilidade de filas para o Sistema Único de Saúde (SUS). O objetivo é trazer transparência para a regulação de saúde pública. 

O sistema permite que pacientes acompanhem de casa (via site e WhatsApp) sua posição exata na fila de espera para encaminhamentos de especialidades médicas (ex: Pediatria, Dermatologia, Cardiologia, etc.), recebendo previsões de atendimento em dias e alertas quando o agendamento for confirmado.



\## 2. Stack Tecnológica Obrigatória

Todas as implementações devem seguir estritamente as tecnologias abaixo. Não utilize alternativas sem perguntar primeiro.



\* \*\*Backend:\*\* Node.js com TypeScript e Express.js.

\* \*\*Banco de Dados:\*\* PostgreSQL.

\* \*\*ORM:\*\* Prisma (para modelagem e acesso ao banco de dados).

\* \*\*Frontend:\*\* React.js (inicializado via Vite) em Single Page Application.

\* \*\*Estilização:\*\* Tailwind CSS e Lucide React (para ícones).

\* \*\*Integrações Simuladas:\*\* 

&#x20; \* Mock de API Governamental (para inserção de novos encaminhamentos).

&#x20; \* API de WhatsApp (Twilio Sandbox ou Evolution API) para notificações.



\## 3. Arquitetura de Pastas

O monorepo está dividido em dois blocos principais:

\- `/backend`: Contém a API REST, regras de negócio, rotas e arquivos do Prisma.

\- `/frontend`: Contém a aplicação React, componentes, telas e serviços de consumo da API.

\- `/mock-gov-api`: (Opcional) Scripts para simular o recebimento de dados externos do SUS.



\## 4. Regras de Negócio e Funcionalidades Core

1\. \*\*Algoritmo de Prioridade da Fila:\*\* A posição não é apenas cronológica. Deve calcular:

&#x20;  - Fila regular.

&#x20;  - Prioridade de Idoso (60+).

&#x20;  - Prioridade de Urgência Clínica (definida no encaminhamento).

2\. \*\*Estimativa de Tempo:\*\* O sistema calcula a previsão em dias com base na posição do usuário e no ritmo médio de atendimento da especialidade na região.

3\. \*\*Mudança de Status (Agendado):\*\* Quando a vez chega, o status muda de "Aguardando" para "Vez", exibindo Data, Horário e Local de atendimento.

4\. \*\*Ciclo de Vida (Feedback):\*\* Após a data marcada, o sistema exige uma confirmação e um feedback de avaliação (estrelas/texto). Ao enviar, o usuário é retirado da fila e o registro é arquivado.



\## 5. UI/UX e Identidade Visual (LEITURA OBRIGATÓRIA)

Na raiz do projeto existe um arquivo chamado \*\*`filasus-prototipo.html`\*\*. 

\*\*Regra para a IA:\*\* Sempre que for criar um componente React ou tela no Frontend, você DEVE ler este arquivo HTML para extrair:

\- A paleta de cores (variáveis CSS como `--primary: #0F5C58`, `--surface`, etc.).

\- A tipografia (Atkinson Hyperlegible e Fraunces).

\- O design system dos cartões (cards), botões (`.btn`, `.btn-primary`) e chips de status (urgência, idoso).

\- A estrutura de Layout responsivo (Sidebar e Content).



\## 6. Roadmap de Desenvolvimento (Fases)

\- \*\*Fase 1:\*\* Fundação (Setup Node, React, Prisma e Postgres).

\- \*\*Fase 2:\*\* Banco de Dados (DER, tabelas e Seeds com 10 especialidades).

\- \*\*Fase 3:\*\* Backend e Core (Autenticação JWT, lógica de fila, endpoints CRUD).

\- \*\*Fase 4:\*\* Frontend (Transformar o protótipo HTML em componentes React dinâmicos conectados à API).

\- \*\*Fase 5:\*\* Integrações (WhatsApp) e Polimento (Tratamento de erros).



\## 7. Instruções Comportamentais para o Agente IA (Gemini CLI)

\- \*\*Seja direto e prático:\*\* Mostre o código, crie os arquivos e evite explicações longas de como o código funciona, a menos que solicitado.

\- \*\*Segurança de Código:\*\* Use variáveis de ambiente (`.env`) para todas as credenciais de banco de dados e APIs. Nunca hardcode senhas.

\- \*\*Tipagem Estrita:\*\* No TypeScript, crie interfaces/types para todas as respostas de API e modelos de banco.

\- \*\*Contexto Prévio:\*\* Antes de executar uma refatoração ou criação de um novo módulo, leia os arquivos relacionados para garantir a consistência com a arquitetura existente.

