import type {
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription';
import { CATEGORY_LABELS, CYCLE_LABELS } from './format';

export const MAX_NAME_LENGTH = 60;
export const MAX_NOTES_LENGTH = 200;
export const MAX_PRICE = 100000;

export type SubscriptionCycle = Subscription['cycle'];

export interface SubscriptionFormValues {
  name: string;
  category: SubscriptionCategory;
  price: string;
  cycle: SubscriptionCycle;
  nextBillingDate: string;
  status: SubscriptionStatus;
  notes: string;
}

export interface SubscriptionPayload {
  name: string;
  category: SubscriptionCategory;
  price: number;
  cycle: SubscriptionCycle;
  nextBillingDate: string;
  status: SubscriptionStatus;
  notes?: string;
}

export type SubscriptionFormErrors = Partial<
  Record<keyof SubscriptionFormValues, string>
>;

const VALID_STATUSES: readonly SubscriptionStatus[] = [
  'activa',
  'pausada',
  'cancelada',
];

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidIsoCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  if (year < 2000 || year > 2100) return false;

  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function parsePriceInput(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return Number.NaN;
  }
  return Number(normalized);
}

export function createInitialFormValues(
  subscription?: Subscription,
): SubscriptionFormValues {
  if (subscription) {
    return {
      name: subscription.name,
      category: subscription.category,
      price: String(subscription.price),
      cycle: subscription.cycle,
      nextBillingDate: subscription.nextBillingDate,
      status: subscription.status,
      notes: subscription.notes ?? '',
    };
  }

  const defaultCategory =
    (Object.keys(CATEGORY_LABELS)[0] as SubscriptionCategory | undefined) ??
    'streaming';

  return {
    name: '',
    category: defaultCategory,
    price: '',
    cycle: 'mensual',
    nextBillingDate: getTodayIsoDate(),
    status: 'activa',
    notes: '',
  };
}

export function validateSubscriptionForm(
  values: SubscriptionFormValues,
): SubscriptionFormErrors {
  const errors: SubscriptionFormErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = 'El nombre es obligatorio.';
  } else if (trimmedName.length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  }

  if (!(values.category in CATEGORY_LABELS)) {
    errors.category = 'Selecciona una categoría válida.';
  }

  const normalizedPrice = values.price.trim().replace(',', '.');
  if (!normalizedPrice) {
    errors.price = 'El importe es obligatorio.';
  } else if (!/^-?\d+(?:\.\d+)?$/.test(normalizedPrice)) {
    errors.price = 'Introduce un número válido (ej. 12,99 o 12.99).';
  } else {
    const numericPrice = Number(normalizedPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      errors.price = 'El importe debe ser mayor que 0.';
    } else if (!/^\d+(?:\.\d{1,2})?$/.test(normalizedPrice)) {
      errors.price = 'Usa como máximo 2 decimales.';
    } else if (numericPrice > MAX_PRICE) {
      errors.price = 'El importe no puede superar 100.000.';
    }
  }

  if (!(values.cycle in CYCLE_LABELS)) {
    errors.cycle = 'Selecciona un ciclo de facturación válido.';
  }

  const trimmedDate = values.nextBillingDate.trim();
  if (!trimmedDate) {
    errors.nextBillingDate = 'La fecha de próximo cobro es obligatoria.';
  } else if (!isValidIsoCalendarDate(trimmedDate)) {
    errors.nextBillingDate = 'Introduce una fecha válida (YYYY-MM-DD).';
  }

  if (!VALID_STATUSES.includes(values.status)) {
    errors.status = 'Selecciona un estado válido.';
  }

  if (values.notes.trim().length > MAX_NOTES_LENGTH) {
    errors.notes = `Las notas no pueden superar los ${MAX_NOTES_LENGTH} caracteres.`;
  }

  return errors;
}

export function hasValidationErrors(errors: SubscriptionFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toSubscriptionPayload(
  values: SubscriptionFormValues,
): SubscriptionPayload {
  const trimmedNotes = values.notes.trim();
  const payload: SubscriptionPayload = {
    name: values.name.trim(),
    category: values.category,
    price: parsePriceInput(values.price),
    cycle: values.cycle,
    nextBillingDate: values.nextBillingDate.trim(),
    status: values.status,
  };

  if (trimmedNotes) {
    payload.notes = trimmedNotes;
  }

  return payload;
}