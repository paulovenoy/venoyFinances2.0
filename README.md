# Venoy Finance 2.0

Quanto ainda dá para gastar hoje? Registre uma compra, acompanhe as faturas e consulte o limite diário no planejamento do mês.

<p align="center">
  <img src="docs/dashboard_preview.jpg" alt="Resumo financeiro do mês" width="43%">
  <img src="docs/quick_entry_preview.jpg" alt="Formulário de lançamento rápido" width="43%">
</p>

## Direto para o lançamento

Com o app rodando, abra [o formulário de despesa](http://localhost:5173/?action=add-expense). O parâmetro `?action=add-expense` abre o formulário ao carregar a página.

No iPhone, crie um atalho com a ação **Abrir URLs** e use o endereço da sua instalação seguido desse parâmetro. Para acioná-lo pela traseira do aparelho, selecione o atalho em **Ajustes → Acessibilidade → Toque → Tocar Atrás**. Use um endereço acessível pelo celular. O `localhost` do computador só funciona no próprio computador.

## Do lançamento ao fechamento

- **Cartões** · Acompanhe compras por cartão e confira as faturas.
- **Planejamento** · Defina orçamentos e metas para o mês.
- **Extrato** · Filtre os lançamentos e [exporte](src/services/export.ts) para CSV, Excel ou PDF.

> Os [dados](src/services/storage.ts) ficam no navegador. Exporte o extrato antes de limpar o armazenamento. A [tela de Face ID](src/components/FaceIDLockScreen.tsx) e o [widget iOS](src/components/IOSWidgetSimulator.tsx) são simulações visuais. O desbloqueio simulado dispensa o PIN. Use dados fictícios.

## Desenvolvimento

React 19 · TypeScript 6 · Vite 8 · Tailwind CSS 4

```sh
git clone https://github.com/paulovenoy/venoyFinances2.0.git
cd venoyFinances2.0
npm ci
npm run dev
```

Use a URL exibida pelo Vite. Rode `npm run lint` para verificar o código e `npm run build` para gerar a pasta `dist/`.

Prefere só lançar entradas e saídas? A [primeira versão](https://github.com/paulovenoy/venoyFinances) roda sem instalação de pacotes.
