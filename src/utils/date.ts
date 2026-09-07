/**
 * Date utilities for PT-BR formatting and Credit Card Invoice cycle calculation
 */

export function formatDatePT(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (isToday) {
    return `Hoje às ${timeStr}`;
  }
  if (isYesterday) {
    return `Ontem às ${timeStr}`;
  }

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }) + ` às ${timeStr}`;
}

export function formatDateShort(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatMonthYearPT(monthYear: string): string {
  // Input: "2026-09"
  const [yearStr, monthStr] = monthYear.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;
  const date = new Date(year, month, 1);
  const monthName = date.toLocaleDateString('pt-BR', { month: 'long' });
  return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} de ${year}`;
}

/**
 * Calculates which invoice month ("YYYY-MM") a credit card transaction belongs to.
 */
export function getInvoiceMonthYear(
  transactionIsoDate: string,
  closingDay: number
): string {
  const tDate = new Date(transactionIsoDate);
  let year = tDate.getFullYear();
  let month = tDate.getMonth(); // 0-11
  const day = tDate.getDate();

  // If transaction day is strictly after closing day, it shifts to the next cycle
  if (day > closingDay) {
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }

  const formattedMonth = String(month + 1).padStart(2, '0');
  return `${year}-${formattedMonth}`;
}

/**
 * Gets closing date and due date ISO strings for a given invoice monthYear "YYYY-MM"
 */
export function getInvoiceDates(
  monthYear: string,
  closingDay: number,
  dueDay: number
): { closingDate: string; dueDate: string } {
  const [yearStr, monthStr] = monthYear.split('-');
  let year = parseInt(yearStr, 10);
  let month = parseInt(monthStr, 10) - 1;

  // Closing date of this cycle
  const closingDate = new Date(year, month, closingDay);

  // Due date is usually in the same month if dueDay > closingDay, or next month if dueDay <= closingDay
  let dueMonth = month;
  let dueYear = year;
  if (dueDay <= closingDay) {
    dueMonth += 1;
    if (dueMonth > 11) {
      dueMonth = 0;
      dueYear += 1;
    }
  }
  const dueDate = new Date(dueYear, dueMonth, dueDay);

  return {
    closingDate: closingDate.toISOString().split('T')[0],
    dueDate: dueDate.toISOString().split('T')[0],
  };
}

/**
 * Calculates consecutive invoice monthYears for installments
 */
export function getInstallmentInvoiceMonths(
  firstInvoiceMonthYear: string,
  totalInstallments: number
): string[] {
  const months: string[] = [];
  const [yearStr, monthStr] = firstInvoiceMonthYear.split('-');
  let year = parseInt(yearStr, 10);
  let month = parseInt(monthStr, 10) - 1;

  for (let i = 0; i < totalInstallments; i++) {
    const currentMonth = (month + i) % 12;
    const yearOffset = Math.floor((month + i) / 12);
    const currentYear = year + yearOffset;
    const formattedMonth = String(currentMonth + 1).padStart(2, '0');
    months.push(`${currentYear}-${formattedMonth}`);
  }

  return months;
}

export function getCurrentMonthYear(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

export function getDaysRemainingInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Math.max(1, lastDay - now.getDate() + 1);
}
