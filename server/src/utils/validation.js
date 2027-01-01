export const MAX_NAME_LENGTH = 60;
export const MAX_NOTES_LENGTH = 200;
export const MAX_PRICE = 100000;

export const VALID_CATEGORIES = [
  'streaming',
  'nube',
  'software',
  'gimnasio',
  'productividad',
];

export const VALID_CYCLES = ['mensual', 'anual'];
export const VALID_STATUSES = ['activa', 'pausada', 'cancelada'];

function isValidIsoCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  if (year < 2000 || year > 2100) return false;

  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function validateSubscriptionInput(body) {
  const errors = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      errors: { body: 'El cuerpo de la petición debe ser un objeto JSON.' },
      data: null,
    };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) {
    errors.name = 'El nombre es obligatorio.';
  } else if (name.length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres.';
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  }

  const category = typeof body.category === 'string' ? body.category : '';
  if (!VALID_CATEGORIES.includes(category)) {
    errors.category = 'Selecciona una categoría válida.';
  }

  let parsedPrice = Number.NaN;
  const rawPrice =
    typeof body.price === 'number'
      ? String(body.price)
      : typeof body.price === 'string'
        ? body.price.trim().replace(',', '.')
        : '';

  if (!rawPrice) {
    errors.price = 'El importe es obligatorio.';
  } else if (!/^-?\d+(?:\.\d+)?$/.test(rawPrice)) {
    errors.price = 'Introduce un número válido.';
  } else {
    const numericPrice = Number(rawPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      errors.price = 'El importe debe ser mayor que 0.';
    } else if (!/^\d+(?:\.\d{1,2})?$/.test(rawPrice)) {
      errors.price = 'Usa como máximo 2 decimales.';
    } else if (numericPrice > MAX_PRICE) {
      errors.price = 'El importe no puede superar 100.000.';
    } else {
      parsedPrice = numericPrice;
    }
  }

  const cycle = typeof body.cycle === 'string' ? body.cycle : '';
  if (!VALID_CYCLES.includes(cycle)) {
    errors.cycle = 'Selecciona un ciclo de facturación válido.';
  }

  const nextBillingDate =
    typeof body.nextBillingDate === 'string' ? body.nextBillingDate.trim() : '';
  if (!nextBillingDate) {
    errors.nextBillingDate = 'La fecha de próximo cobro es obligatoria.';
  } else if (!isValidIsoCalendarDate(nextBillingDate)) {
    errors.nextBillingDate = 'Introduce una fecha válida (YYYY-MM-DD).';
  }

  const status = typeof body.status === 'string' ? body.status : '';
  if (!VALID_STATUSES.includes(status)) {
    errors.status = 'Selecciona un estado válido.';
  }

  let notes;
  if (body.notes !== undefined && body.notes !== null) {
    if (typeof body.notes !== 'string') {
      errors.notes = 'Las notas deben ser texto.';
    } else {
      const trimmedNotes = body.notes.trim();
      if (trimmedNotes.length > MAX_NOTES_LENGTH) {
        errors.notes = `Las notas no pueden superar los ${MAX_NOTES_LENGTH} caracteres.`;
      } else if (trimmedNotes) {
        notes = trimmedNotes;
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors, data: null };
  }

  const data = {
    name,
    category,
    price: parsedPrice,
    cycle,
    nextBillingDate,
    status,
    ...(notes ? { notes } : {}),
  };

  return { errors: {}, data };
}

export function validateStatusInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      error: 'El cuerpo de la petición debe ser un objeto JSON.',
      status: null,
    };
  }

  const status = typeof body.status === 'string' ? body.status : '';
  if (!VALID_STATUSES.includes(status)) {
    return {
      error: 'Selecciona un estado válido (activa, pausada o cancelada).',
      status: null,
    };
  }

  return { error: null, status };
}