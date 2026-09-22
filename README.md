<div align="center">

# 💎 Venoy Finance 2.0 💚

[![React 18](https://img.shields.io/badge/React-18-10B981?style=for-the-badge&logo=react&labelColor=0B0F17)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&labelColor=0B0F17)](https://www.typescriptlang.org/)
[![TailwindCSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&labelColor=0B0F17)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-Offline_First-00FF88?style=for-the-badge&labelColor=0B0F17)](https://developer.mozilla.org)
[![iOS 18](https://img.shields.io/badge/iOS_18-Back_Tap-000000?style=for-the-badge&logo=apple&labelColor=0B0F17)](https://apple.com)

<p align="center">
  <b>💚 Controle financeiro pessoal de alta performance para iPhone com Back Tap, faturas de cartão e PWA offline.</b>
</p>

</div>

---

## 📸 Previews do Aplicativo (iPhone 16 Pro)

<div align="center">
  <img src="docs/dashboard_preview.jpg" alt="Venoy Finance Dashboard" width="45%" />
  &nbsp;&nbsp;
  <img src="docs/quick_entry_preview.jpg" alt="Registro Rápido em < 5 segundos" width="45%" />
</div>

---

## ✨ Principais Funcionalidades do Venoy 2.0

### ⚡ 1. Tela de Registro Rápido (&lt; 5 Segundos)
- **Acionamento Instantâneo**: Abra a tela de novo gasto em menos de 1 segundo através do Toque Atrás no iPhone, Siri, botão central ou URL (`?action=add-expense`).
- **Teclado Financeiro Numérico**: Formatação automática em tempo real em Reais (`R$ 0,00`).
- **Atalhos de Descrição**: Botões de um toque (*Almoço, Gasolina, Mercado, Uber, Farmácia...*).
- **Anexo de Comprovante & Observação**: Anexe fotos de recibos e observações detalhadas.
- **Notificação e Desfazer**: Toast visual com botão imediato para **Desfazer (Undo)** o último gasto.

---

### 💳 2. Cartões de Crédito & Gestão de Faturas
- **Cards Físicos Fictícios**: Nubank, Itaú, C6, Mercado Pago com limites e cores customizadas.
- **Motor de Ciclo de Faturas**: Cálculo inteligente considerando **Dia de Fechamento** e **Dia de Vencimento**.
- **Compras Parceladas (1x a 12x)**: Lançamento automático de parcelas futuras divididas mês a mês.
- **Baixa/Pagamento de Fatura**: Baixa com um clique debitando diretamente da conta bancária escolhida.
- **Privacidade Absoluta**: Jamais solicita ou armazena números completos de cartão, CVV ou senhas bancárias.

---

### 🎯 3. Planejamento Mensal & Calculadora de Limite Diário
- **Limite Diário Disponível**: `(Orçamento Restante) / (Dias Restantes do Mês)` para que você saiba exatamente quanto pode gastar por dia sem estourar o mês.
- **Tetos por Categoria**: Progresso visual com alertas de atenção (≥80%) e alerta vermelho (≥100%).
- **Metas de Economia**: Acompanhamento de metas (*Reserva de Emergência, Viagem...*) com aportes e animação comemorativa de confete 🎉.

---

### 📊 4. Painel Principal (Dashboard)
- Cards de Métricas: **Gasto Hoje**, **Gasto no Mês**, **Recebido**, **Saldo do Mês** e **Limite Disponível nos Cartões**.
- **Gráfico Interativo de Evolução**: Gráfico em SVG de área/barras mostrando os últimos 7 dias.
- **Rank de Categorias**: Distribuição percentual das maiores despesas.

---

### 🔍 5. Extrato, Filtros & Exportação
- Filtros avançados por busca de texto, categoria, forma de pagamento, tipo e período.
- Exportação nativa para **CSV**, **Excel (.xlsx)** e **Relatório PDF formatado**.

---

### 📱 6. PWA Offline & Widgets iOS 18
- **Widgets da Tela Inicial**: Pré-visualizador de Widgets do iOS 18 nos tamanhos Pequeno (2x2), Médio (4x2) e Grande (4x4).
- **Proteção por Biometria / PIN**: Tela de bloqueio biométrico com simulador de Face ID.
- **Funcionamento Offline**: Caching via Service Worker para usar mesmo sem sinal de celular.

---

## 📲 Como Configurar o Toque Atrás no iPhone (Back Tap)

1. No seu iPhone, abra o app **Atalhos** (Shortcuts).
2. Criar novo atalho com a ação **Abrir URL**:
   `http://<SEU_IP_LOCAL>:5173/?action=add-expense`
3. Nomeie o atalho como **"Adicionar gasto no Venoy Finance"**.
4. Acesse: **Ajustes > Acessibilidade > Toque > Tocar Atrás > Toque Duplo**.
5. Selecione o atalho **Adicionar gasto no Venoy Finance**.

> 💡 *Dois toques na parte traseira do seu iPhone abrirão o formulário de gasto em menos de 1 segundo!*

---

## 🎬 Roteiro para Gravação do Vídeo de Demonstração (Demo Reel)

Se você deseja gravar um vídeo ou tela do iPhone para postar no GitHub / LinkedIn / Instagram:

1. **Cena 1 (Abertura)**: Mostrar o iPhone na tela de início -> Dar 2 toques na parte de trás -> O Venoy abre o Registro Rápido instantaneamente.
2. **Cena 2 (Lançamento Rápido)**: Digitar `48,50`, tocar em *Almoço*, selecionar *Pix* -> Tocar em **Salvar Gasto** -> Mostrar a confirmação em Toast.
3. **Cena 3 (Dashboard & Cartões)**: Deslizar pelo Dashboard -> Mostrar o gráfico de evolução dos últimos 7 dias -> Trocar para a aba **Cartões** e mostrar o card do Nubank e Itaú.
4. **Cena 4 (Planejamento & Widgets)**: Mostrar a Calculadora de Limite Diário ("Você pode gastar R$ X/dia") -> Abrir o simulador de **Widgets do iOS 18**.

---

## 📂 Arquitetura do Projeto

```text
venoyFinances2.0/
├── docs/                      # Previews da interface e documentação do Back Tap
│   ├── dashboard_preview.jpg  # Preview do Dashboard consolidado (iPhone)
│   └── quick_entry_preview.jpg# Preview do Registro Rápido (< 5 segundos)
├── public/                    # Manifest PWA, ícones nativos e service worker
├── src/                       # Código-fonte da aplicação
│   ├── assets/                # Vetores e imagens
│   ├── components/            # Componentes visuais com design iOS 18
│   │   ├── Cards/             # Gestão de cartões e faturas
│   │   ├── Dashboard/         # Métricas, gráficos e limite diário
│   │   ├── QuickEntry/        # Teclado numérico e lançamento instantâneo
│   │   └── Widgets/           # Simulador de widgets nativos do iOS 18
│   ├── context/               # Gerenciador de estado das finanças
│   ├── hooks/                 # Hooks de persistência e eventos do Back Tap
│   └── types/                 # Interfaces e contratos TypeScript
├── index.html                 # Ponto de entrada com meta tags PWA
├── package.json               # Dependências do projeto
├── vite.config.ts             # Configuração de compilação Vite
└── README.md                  # Documentação do projeto
```

---

## 💻 Como Rodar o Projeto Localmente

```bash
# 1. Clonar o repositório
git clone https://github.com/paulovenoy/venoyFinances2.0.git

# 2. Entrar na pasta do projeto
cd venoyFinances2.0

# 3. Instalar as dependências
npm install

# 4. Iniciar o servidor de desenvolvimento
npm run dev
```

Abra o navegador em `http://localhost:5173` ou pelo IP da sua rede local no seu iPhone.

---

## 🛠️ Tecnologias Utilizadas

- **React 18** (Vite + TypeScript)
- **Tailwind CSS v4** (Design System iOS 18 & Glassmorphic Effects)
- **Lucide Icons** (Iconografia consistente)
- **jsPDF & jsPDF-AutoTable** (Geração de PDFs)
- **XLSX** (Exportação Excel)
- **Canvas Confetti** (Efeitos visuais)
- **PWA Service Worker** (Suporte Offline)

---

## 📄 Licença

Este projeto está licenciado sob a licença [MIT](LICENSE).

---

<div align="center">
  <sub>Desenvolvido com 💚 por <b>Paulo Venoy</b> • Venoy Studio</sub>
</div>
