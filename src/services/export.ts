import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Transaction, PaymentMethod, Category } from '../types/finance';
import { formatCurrency } from '../utils/currency';
import { formatDatePT } from '../utils/date';

export function exportTransactionsToCSV(
  transactions: Transaction[],
  categories: Category[],
  paymentMethods: PaymentMethod[]
): void {
  const getCatName = (id: string) => categories.find(c => c.id === id)?.name || id;
  const getPmName = (id: string) => paymentMethods.find(p => p.id === id)?.name || id;

  const headers = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Forma de Pagamento', 'Valor (R$)', 'Observações'];

  const rows = transactions.map(t => [
    formatDatePT(t.date),
    t.type === 'expense' ? 'Gasto' : t.type === 'income' ? 'Receita' : 'Transferência',
    `"${t.description.replace(/"/g, '""')}"`,
    `"${getCatName(t.categoryId)}"`,
    `"${getPmName(t.paymentMethodId)}"`,
    (t.type === 'expense' ? -t.amount : t.amount).toFixed(2).replace('.', ','),
    `"${(t.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Venoy_Finance_Extrato_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
}

export function exportTransactionsToExcel(
  transactions: Transaction[],
  categories: Category[],
  paymentMethods: PaymentMethod[]
): void {
  const getCatName = (id: string) => categories.find(c => c.id === id)?.name || id;
  const getPmName = (id: string) => paymentMethods.find(p => p.id === id)?.name || id;

  const data = transactions.map(t => ({
    Data: formatDatePT(t.date),
    Tipo: t.type === 'expense' ? 'Gasto' : t.type === 'income' ? 'Receita' : 'Transferência',
    Descrição: t.description,
    Categoria: getCatName(t.categoryId),
    'Forma de Pagamento': getPmName(t.paymentMethodId),
    'Valor (R$)': t.type === 'expense' ? -t.amount : t.amount,
    Observações: t.notes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Lançamentos');
  XLSX.writeFile(workbook, `Venoy_Finance_Extrato_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportTransactionsToPDF(
  transactions: Transaction[],
  categories: Category[],
  paymentMethods: PaymentMethod[]
): void {
  const doc = new jsPDF();
  const getCatName = (id: string) => categories.find(c => c.id === id)?.name || id;
  const getPmName = (id: string) => paymentMethods.find(p => p.id === id)?.name || id;

  // Header branding
  doc.setFillColor(9, 9, 11);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('VENOY FINANCE', 14, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Relatório Financeiro Pessoal', 14, 25);
  doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 145, 25);

  // Summary calculation
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(`Total Receitas: ${formatCurrency(totalIncome)}`, 14, 42);
  doc.text(`Total Gastos: ${formatCurrency(totalExpense)}`, 80, 42);
  doc.text(`Balanço: ${formatCurrency(balance)}`, 150, 42);

  const tableBody = transactions.map(t => [
    formatDatePT(t.date).split(' às ')[0],
    t.description,
    getCatName(t.categoryId),
    getPmName(t.paymentMethodId),
    t.type === 'expense' ? `-${formatCurrency(t.amount)}` : `+${formatCurrency(t.amount)}`,
  ]);

  autoTable(doc, {
    startY: 48,
    head: [['Data', 'Descrição', 'Categoria', 'Forma de Pagto.', 'Valor']],
    body: tableBody,
    theme: 'grid',
    headStyles: {
      fillColor: [24, 24, 27],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
  });

  doc.save(`Venoy_Finance_Relatorio_${new Date().toISOString().split('T')[0]}.pdf`);
}
