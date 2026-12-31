import { useState } from 'react';
import type { FormEvent } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import type {
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription';
import { CATEGORY_LABELS, CYCLE_LABELS, formatCurrency } from '../utils/format';
import {
  createInitialFormValues,
  hasValidationErrors,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  parsePriceInput,
  toSubscriptionPayload,
  validateSubscriptionForm,
} from '../utils/validation';
import type {
  SubscriptionCycle,
  SubscriptionFormValues,
  SubscriptionPayload,
} from '../utils/validation';

interface SubscriptionFormProps {
  initialSubscription?: Subscription;
  submitLabel?: string;
  isSubmitting?: boolean;
  serverError?: string | null;
  onSubmit: (payload: SubscriptionPayload) => void;
  onCancel: () => void;
}

const CATEGORY_ENTRIES = Object.entries(CATEGORY_LABELS) as [
  SubscriptionCategory,
  string,
][];

const CYCLE_ENTRIES = Object.entries(CYCLE_LABELS) as [
  SubscriptionCycle,
  string,
][];

const STATUS_OPTIONS: readonly { value: SubscriptionStatus; label: string }[] = [
  { value: 'activa', label: 'Activa' },
  { value: 'pausada', label: 'Pausada' },
  { value: 'cancelada', label: 'Cancelada' },
];

type FormField = keyof SubscriptionFormValues;

export function SubscriptionForm({
  initialSubscription,
  submitLabel,
  isSubmitting = false,
  serverError = null,
  onSubmit,
  onCancel,
}: SubscriptionFormProps) {
  const { currency } = usePreferences();
  const [values, setValues] = useState<SubscriptionFormValues>(() =>
    createInitialFormValues(initialSubscription),
  );
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>(
    {},
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const errors = validateSubscriptionForm(values);
  const isEditing = Boolean(initialSubscription);
  const resolvedSubmitLabel =
    submitLabel ?? (isEditing ? 'Guardar cambios' : 'Crear suscripción');

  const updateField = <K extends FormField>(
    field: K,
    value: SubscriptionFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const markTouched = (field: FormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: FormField): string | undefined =>
    hasSubmitted || touched[field] ? errors[field] : undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (hasValidationErrors(errors)) {
      return;
    }

    onSubmit(toSubscriptionPayload(values));
  };

  const parsedPrice = parsePriceInput(values.price);
  const showAnnualPreview =
    values.cycle === 'anual' &&
    !errors.price &&
    Number.isFinite(parsedPrice) &&
    parsedPrice > 0;

  const notesLength = values.notes.trim().length;

  const inputClassName = (field: FormField) =>
    `w-full rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
      getFieldError(field)
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-500/80 dark:focus:ring-red-950'
        : 'border-zinc-200 focus:border-zinc-400 focus:ring-zinc-200 dark:border-zinc-700 dark:focus:border-zinc-500 dark:focus:ring-zinc-800'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </div>
      )}

      <div>
        <label
          htmlFor="sub-name"
          className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Nombre del servicio
        </label>
        <input
          id="sub-name"
          type="text"
          value={values.name}
          onChange={(event) => updateField('name', event.target.value)}
          onBlur={() => markTouched('name')}
          placeholder="Ej. Netflix, Figma, iCloud..."
          autoFocus={!isEditing}
          aria-invalid={Boolean(getFieldError('name'))}
          aria-describedby={getFieldError('name') ? 'sub-name-error' : undefined}
          className={inputClassName('name')}
        />
        <div className="mt-1 flex items-start justify-between gap-2">
          {getFieldError('name') ? (
            <p
              id="sub-name-error"
              role="alert"
              className="text-xs text-red-600 dark:text-red-400"
            >
              {getFieldError('name')}
            </p>
          ) : (
            <span />
          )}
          <span className="shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
            {values.name.trim().length}/{MAX_NAME_LENGTH}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sub-category"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Categoría
          </label>
          <select
            id="sub-category"
            value={values.category}
            onChange={(event) =>
              updateField('category', event.target.value as SubscriptionCategory)
            }
            onBlur={() => markTouched('category')}
            aria-invalid={Boolean(getFieldError('category'))}
            aria-describedby={
              getFieldError('category') ? 'sub-category-error' : undefined
            }
            className={inputClassName('category')}
          >
            {CATEGORY_ENTRIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {getFieldError('category') && (
            <p
              id="sub-category-error"
              role="alert"
              className="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {getFieldError('category')}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-status"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Estado
          </label>
          <select
            id="sub-status"
            value={values.status}
            onChange={(event) =>
              updateField('status', event.target.value as SubscriptionStatus)
            }
            onBlur={() => markTouched('status')}
            aria-invalid={Boolean(getFieldError('status'))}
            aria-describedby={
              getFieldError('status') ? 'sub-status-error' : undefined
            }
            className={inputClassName('status')}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {getFieldError('status') && (
            <p
              id="sub-status-error"
              role="alert"
              className="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {getFieldError('status')}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sub-price"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Importe ({currency})
          </label>
          <input
            id="sub-price"
            type="text"
            inputMode="decimal"
            value={values.price}
            onChange={(event) => updateField('price', event.target.value)}
            onBlur={() => markTouched('price')}
            placeholder="Ej. 12,99"
            aria-invalid={Boolean(getFieldError('price'))}
            aria-describedby={
              getFieldError('price') ? 'sub-price-error' : undefined
            }
            className={inputClassName('price')}
          />
          {getFieldError('price') ? (
            <p
              id="sub-price-error"
              role="alert"
              className="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {getFieldError('price')}
            </p>
          ) : (
            showAnnualPreview && (
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Equivale a {formatCurrency(parsedPrice / 12, currency)} / mes
              </p>
            )
          )}
        </div>

        <div>
          <label
            htmlFor="sub-cycle"
            className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Ciclo de facturación
          </label>
          <select
            id="sub-cycle"
            value={values.cycle}
            onChange={(event) =>
              updateField('cycle', event.target.value as SubscriptionCycle)
            }
            onBlur={() => markTouched('cycle')}
            aria-invalid={Boolean(getFieldError('cycle'))}
            aria-describedby={
              getFieldError('cycle') ? 'sub-cycle-error' : undefined
            }
            className={inputClassName('cycle')}
          >
            {CYCLE_ENTRIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {getFieldError('cycle') && (
            <p
              id="sub-cycle-error"
              role="alert"
              className="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {getFieldError('cycle')}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="sub-date"
          className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Próximo cobro
        </label>
        <input
          id="sub-date"
          type="date"
          value={values.nextBillingDate}
          onChange={(event) => updateField('nextBillingDate', event.target.value)}
          onBlur={() => markTouched('nextBillingDate')}
          aria-invalid={Boolean(getFieldError('nextBillingDate'))}
          aria-describedby={
            getFieldError('nextBillingDate') ? 'sub-date-error' : undefined
          }
          className={inputClassName('nextBillingDate')}
        />
        {getFieldError('nextBillingDate') && (
          <p
            id="sub-date-error"
            role="alert"
            className="mt-1 text-xs text-red-600 dark:text-red-400"
          >
            {getFieldError('nextBillingDate')}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="sub-notes"
          className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Notas{' '}
          <span className="font-normal text-zinc-400 dark:text-zinc-500">
            (opcional)
          </span>
        </label>
        <textarea
          id="sub-notes"
          rows={3}
          value={values.notes}
          onChange={(event) => updateField('notes', event.target.value)}
          onBlur={() => markTouched('notes')}
          placeholder="Plan contratado, cuenta compartida, recordatorio..."
          aria-invalid={Boolean(getFieldError('notes'))}
          aria-describedby={
            getFieldError('notes') ? 'sub-notes-error' : undefined
          }
          className={`${inputClassName('notes')} resize-none`}
        />
        <div className="mt-1 flex items-start justify-between gap-2">
          {getFieldError('notes') ? (
            <p
              id="sub-notes-error"
              role="alert"
              className="text-xs text-red-600 dark:text-red-400"
            >
              {getFieldError('notes')}
            </p>
          ) : (
            <span />
          )}
          <span
            className={`shrink-0 text-[11px] ${
              notesLength > MAX_NOTES_LENGTH
                ? 'text-red-600 dark:text-red-400'
                : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {notesLength}/{MAX_NOTES_LENGTH}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isSubmitting ? 'Guardando...' : resolvedSubmitLabel}
        </button>
      </div>
    </form>
  );
}