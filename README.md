# 🖥️ Mini-ERP | Asset Management & Dynamic Hardware Templates

> **Estudo de Caso de Engenharia de Software & Infraestrutura de TI**  
> Projetado e desenvolvido do zero por **Aaron Gabriel Maciel Nascimento**  
> [Portfólio Oficial](https://aaron-nascimento-portfolio.vercel.app/) · [GitHub (@aarongmn7)](https://github.com/aarongmn7) · [LinkedIn](https://www.linkedin.com/in/aaron-nascimento-dev/)

---

## 🎯 1. Problema de Negócio Resolvido

Em operações de **Telecom, NOC (Network Operations Center), Suporte de TI e Provedores de Infraestrutura**, o controle patrimonial de hardware sofre com dois problemas clássicos:
1. **Rigidez de Schema:** Um Firewall UTM possui atributos técnicos (Throughput, Alta Disponibilidade HA, Firmware) completamente diferentes de um Switch L3 (Portas SFP+, PoE+, VLAN de Gerência) ou de um Servidor Rack 2U (RAID, iDRAC/IPMI, Memória ECC). Sistemas tradicionais exigem migrações de banco de dados a cada novo tipo de equipamento.
2. **Despadronização de Tags Patrimoniais:** Quando um equipamento sai do estoque interno (`STK`) e é alocado em um cliente corporativo (ex: `VTX`), o rastreio físico e lógico frequentemente perde consistência.

O **Mini-ERP | Asset Management** resolve ambos os desafios através de um **Motor de Templates com Ficha Técnica Dinâmica (JSON Schema)** aliado a um **Gerador Determinístico de Tags Patrimoniais**.

---

## 🏗️ 2. Arquitetura Técnica & Diferenciais de Engenharia

* **Motor de Templates Dinâmicos (`custom_fields` + `specs`):** Permite criar categorias de equipamentos com atributos tipados (`STR` Texto Livre, `BOOL` Sim/Não, `ENUM` Múltipla Escolha) que renderizam formulários dinâmicos em tempo de execução no React sem necessidade de `ALTER TABLE`.
* **Geração e Recálculo Automático de Tags (`TEMPLATE-ID-CLIENTE`):**
  * Extrai automaticamente siglas de 3 letras para clientes corporativos (ex: *Vortex Telecomunicações* $\rightarrow$ `VTX`).
  * Gera tags baseadas no ID primário imutável do banco (`FIREWALL-UTM-001-VTX` ou `ROTEADOR-BORDA-BGP-003-STK`), evitando colisões de concorrência em deleções.
  * Atualiza automaticamente as tags patrimoniais caso o ativo mude de cliente/estoque ou a sigla do cliente seja alterada.
* **Validação Estrita de Contratos (Zod):** Todos os payloads de entrada (`POST`/`PUT` de Templates, Clientes e Ativos) passam por schemas `zod` no Backend antes de atingir a camada de persistência.
* **Seed Automático de Demonstração:** Ao iniciar com o banco vazio, o sistema popula automaticamente templates reais de infraestrutura (Firewall UTM, Switch Core L3, Roteador Borda BGP, Servidor Rack 2U), clientes fictícios e ativos de demonstração.
* **Design System "Aaron Dev Monochrome" (Light & Dark OLED):** Interface em estilo *Bento UI* construída com variáveis CSS semânticas, tipografia `Inter` + `JetBrains Mono`, alto contraste para ambientes de monitoramento (NOC) e persistência de tema no `localStorage`.

---

## 🛠️ 3. Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Frontend (SPA)** | React 18, Vite 5, Tailwind CSS, React Router v6, Axios, Lucide Icons |
| **Backend (API REST)** | Node.js, Express, Zod (Schema Validation), CORS |
| **Persistência (SQL)** | SQLite3, Knex.js (Query Builder & Schema Builder com Foreign Keys ativas) |
| **Design System** | Aaron Dev Monochrome (Zinc Light & Pure OLED Dark Mode) |

---

## 🗄️ 4. Modelagem de Dados (Schema Relacional + JSON)

```
┌──────────────────────────┐       ┌──────────────────────────┐       ┌──────────────────────────┐
│        templates         │       │          assets          │       │         clients          │
├──────────────────────────┤       ├──────────────────────────┤       ├──────────────────────────┤
│ id (PK)                  │1     N│ id (PK)                  │N     1│ id (PK)                  │
│ tenant_id (INT)          │◄──────┤ templateId (FK CASCADE)  │       │ tenant_id (INT)          │
│ name (VARCHAR)           │       │ clientId (FK SET NULL)   ├──────►│ name (VARCHAR)           │
│ custom_fields (JSON TXT) │       │ tenant_id (INT)          │       │ code (CHAR 3)            │
└──────────────────────────┘       │ name (TAG PATRIMONIAL)   │       │ email (VARCHAR)          │
                                   │ status (ENUM)            │       │ phone (VARCHAR)          │
                                   │ sn (SERIAL NUMBER)       │       └──────────────────────────┘
                                   │ mac (MAC ADDRESS)        │
                                   │ specs (JSON TXT)         │
                                   └──────────────────────────┘
```

---

## 🚀 5. Como Executar Localmente

### Pré-requisitos
* **Node.js** (v18+ recomendado)

### Passo 1: Iniciar o Backend (API + SQLite)
```bash
cd backend
npm install
npm start
```
> O servidor iniciará em `http://localhost:3000`. Caso o banco esteja vazio, o **Seed Automático** criará os templates, clientes e ativos de demonstração instantaneamente.

### Passo 2: Iniciar o Frontend (React + Vite)
Em um novo terminal:
```bash
cd frontend
npm install
npm run dev
```
> Acesse a interface no navegador (geralmente em `http://localhost:5173`) e clique em **"Acesso Rápido Recrutador (1-Click Demo)"** na tela de login.

---

## 👨‍💻 Autor & Contato

Desenvolvido por **Aaron Gabriel Maciel Nascimento** — Engenheiro de Software / Desenvolvedor Fullstack.

* 🌐 **Portfólio:** [aaron-nascimento-portfolio.vercel.app](https://aaron-nascimento-portfolio.vercel.app/)
* 💻 **GitHub:** [github.com/aarongmn7](https://github.com/aarongmn7)
* 🔗 **LinkedIn:** [linkedin.com/in/aaron-nascimento-dev](https://www.linkedin.com/in/aaron-nascimento-dev/)
