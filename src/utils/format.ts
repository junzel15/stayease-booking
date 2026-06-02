import { differenceInCalendarDays, format, isValid, parse } from 'date-fns';

export const formatCurrency = (amount: number, currency = 'USD'): string => {
  const symbol = currency === 'USD' ? '$' : `${currency} `;
  return `${symbol}${amount.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDateDisplay = (iso: string): string => {
  const d = new Date(iso);
  if (!isValid(d)) return iso;
  return format(d, 'MMM d, yyyy');
};

export const formatShortDate = (iso: string): string => {
  const d = new Date(iso);
  if (!isValid(d)) return iso;
  return format(d, 'MMM d');
};

export const parseInputDate = (input: string): Date | null => {
  if (!input) return null;
  const parsed = parse(input, 'yyyy-MM-dd', new Date());
  return isValid(parsed) ? parsed : null;
};

export const nightsBetween = (checkIn: string, checkOut: string): number => {
  const ci = parseInputDate(checkIn);
  const co = parseInputDate(checkOut);
  if (!ci || !co) return 0;
  const n = differenceInCalendarDays(co, ci);
  return n > 0 ? n : 0;
};

export const computePriceBreakdown = (pricePerNight: number, nights: number) => {
  const subtotal = pricePerNight * nights;
  const serviceFee = Math.round(subtotal * 0.12);
  const taxes = Math.round(subtotal * 0.08);
  const total = subtotal + serviceFee + taxes;
  return { subtotal, serviceFee, taxes, total };
};

export const todayISO = (): string => format(new Date(), 'yyyy-MM-dd');
