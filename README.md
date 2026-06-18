# 💻 Mini-ERP - Sistema de Gestão de Ativos de TI

Este é um sistema completo de ERP modular projetado para centralizar, monitorar e gerenciar o ciclo de vida de ativos de tecnologia (computadores, servidores, switches e dispositivos móveis). O projeto foi construído utilizando uma arquitetura moderna separando totalmente o ecossistema de API (Backend) e a interface SPA (Frontend).

---

## 🛠️ Tecnologias Utilizadas

### Frontend
* **React** (Componentização modular e gerenciamento de estados unificados)
* **Vite** (Ambiente de desenvolvimento rápido e bundling otimizado)
* **Tailwind CSS** (Estilização utilitária responsiva e suporte a Dark Mode nativo)
* **React Router Dom** (Arquitetura de rotas dinâmicas e proteção de acessos)
* **Axios** (Integração e consumo da API REST)
* **Lucide React** (Pacote de ícones dinâmicos de interface)

### Backend & Banco de Dados
* **Node.js** (Ambiente de execução assíncrono para o servidor)
* **API REST** (Arquitetura padronizada para endpoints corporativos)
* **SQL (SQLite)** (Persistência, relacionamentos entre tabelas e integridade dos dados de negócios)

---

## 📦 Estrutura Modular do Projeto

O ecossistema é dividido de forma limpa para facilitar a escalabilidade e a manutenção do código:

* **`/backend`**: Centraliza os servidores, mapeamento de rotas HTTP, controllers de regras de negócio e consultas ao banco de dados SQL.
* **`/frontend/src/components`**: Componentes reutilizáveis de alto desempenho, como formulários inteligentes (`AssetForm`), tabelas de renderização dinâmica (`AssetTable`) e layouts de navegação corporativa (`Sidebar`).
* **`/frontend/src/context`**: Estados globais do sistema, incluindo controle dinâmico de temas (`ThemeContext`).
* **`/frontend/src/pages`**: Telas principais da aplicação:
  * `Dashboard`: Métricas operacionais em tempo real.
  * `Inventory`: Painel de controle e listagem de inventário de hardware.
  * `Clients` / `Models`: Cadastro e gerenciamento de vínculos corporativos.
  * `Login`: Fluxo seguro de autenticação de usuários.

---

## 🚀 Como Executar o Projeto Localmente

1. Clone o repositório para a sua máquina.
2. Acesse a pasta `/backend`, instale as dependências com `npm install` e inicie o servidor com `npm start`.
3. Acesse a pasta `/frontend`, instale as dependências com `npm install` e inicie a interface com `npm run dev`.
