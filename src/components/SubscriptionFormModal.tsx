import { useEffect } from 'react';
import type { Subscription } from '../types/subscription';
import type { SubscriptionPayload } from '../utils/validation';
import { SubscriptionForm } from './SubscriptionForm';

interface SubscriptionFormModalProps {
  isOpen: boolean;
  initialSubscription?: Subscription;
  title?: string;
  description?: string;
  isSubmitting?: boolean;
  serverError?: string | null;
  onSubmit: (payload: SubscriptionPayload) => void;
  onClose: () => void;
}

export function SubscriptionFormModal({
  isOpen,
  initialSubscription,
  title,
  description,
  isSubmitting = false,
  serverError = null,
  onSubmit,
  onClose,
}: SubscriptionFormModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialSubscription);
  const resolvedTitle =
    title ?? (isEditing ? 'Editar suscripción' : 'Nueva suscripción');
  const resolvedDescription =
    description ??
    (isEditing
      ? 'Modifica los datos del servicio y guarda los cambios.'
      : 'Añade un nuevo servicio recurrente para incluirlo en tus métricas.');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px] dark:bg-zinc-950/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscription-form-modal-title"
      onClick={isSubmitting ? undefined : onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id="subscription-form-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {resolvedTitle}
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {resolvedDescription}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar formulario"
            className="rounded-lg px-2 py-1 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            ✕
          </button>
        </div>

        <SubscriptionForm
          key={initialSubscription?.id ?? 'create'}
          initialSubscription={initialSubscription}
          isSubmitting={isSubmitting}
          serverError={serverError}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}