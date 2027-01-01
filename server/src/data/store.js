import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'subscriptions.json');

const SEED_SUBSCRIPTIONS = [
  {
    id: 'sub-1',
    name: 'Netflix',
    category: 'streaming',
    price: 12.99,
    cycle: 'mensual',
    nextBillingDate: '2027-01-15',
    status: 'activa',
    notes: 'Plan estándar',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-2',
    name: 'Spotify Duo',
    category: 'streaming',
    price: 14.99,
    cycle: 'mensual',
    nextBillingDate: '2027-01-08',
    status: 'activa',
    notes: 'Plan compartido',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-3',
    name: 'Google One',
    category: 'nube',
    price: 19.99,
    cycle: 'anual',
    nextBillingDate: '2027-03-20',
    status: 'activa',
    notes: '100 GB almacenamiento',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-4',
    name: 'GitHub Copilot',
    category: 'software',
    price: 100,
    cycle: 'anual',
    nextBillingDate: '2027-01-28',
    status: 'activa',
    notes: 'Suscripción individual',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-5',
    name: 'Gimnasio Local',
    category: 'gimnasio',
    price: 34.9,
    cycle: 'mensual',
    nextBillingDate: '2027-01-05',
    status: 'pausada',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-6',
    name: 'Notion Plus',
    category: 'productividad',
    price: 96,
    cycle: 'anual',
    nextBillingDate: '2027-02-01',
    status: 'cancelada',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
];

async function writeSubscriptions(items) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

async function readSubscriptions() {
  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      throw new Error('El archivo de datos no contiene un array válido.');
    }

    return parsed;
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      const initial = SEED_SUBSCRIPTIONS.map((item) => ({ ...item }));
      await writeSubscriptions(initial);
      return initial;
    }
    throw error;
  }
}

export async function getAllSubscriptions() {
  return readSubscriptions();
}

export async function getSubscriptionById(id) {
  const items = await readSubscriptions();
  return items.find((item) => item.id === id) ?? null;
}

export async function createSubscription(payload) {
  const items = await readSubscriptions();
  const now = new Date().toISOString();

  const newSubscription = {
    id: randomUUID(),
    name: payload.name,
    category: payload.category,
    price: payload.price,
    cycle: payload.cycle,
    nextBillingDate: payload.nextBillingDate,
    status: payload.status,
    createdAt: now,
    updatedAt: now,
    ...(payload.notes ? { notes: payload.notes } : {}),
  };

  await writeSubscriptions([newSubscription, ...items]);
  return newSubscription;
}

export async function updateSubscription(id, payload) {
  const items = await readSubscriptions();
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const existing = items[index];
  const updated = {
    id: existing.id,
    name: payload.name,
    category: payload.category,
    price: payload.price,
    cycle: payload.cycle,
    nextBillingDate: payload.nextBillingDate,
    status: payload.status,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  if (payload.notes) {
    updated.notes = payload.notes;
  }

  items[index] = updated;
  await writeSubscriptions(items);
  return updated;
}

export async function updateSubscriptionStatus(id, status) {
  const items = await readSubscriptions();
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const updated = {
    ...items[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  items[index] = updated;
  await writeSubscriptions(items);
  return updated;
}

export async function deleteSubscription(id) {
  const items = await readSubscriptions();
  const filtered = items.filter((item) => item.id !== id);

  if (filtered.length === items.length) return false;

  await writeSubscriptions(filtered);
  return true;
}

export async function resetSubscriptions() {
  const initial = SEED_SUBSCRIPTIONS.map((item) => ({ ...item }));
  await writeSubscriptions(initial);
  return initial;
}