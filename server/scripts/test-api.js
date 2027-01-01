import assert from 'node:assert/strict';

const BASE_URL = (process.env.API_URL ?? 'http://localhost:3001/api').replace(
  /\/+$/,
  '',
);

async function runTests() {
  let passed = 0;
  let createdId = null;
  let deletedId = null;

  async function check(name, fn) {
    await fn();
    passed += 1;
    console.log(`OK  - ${name}`);
  }

  try {
    await check('GET /health responde 200 ok', async () => {
      const res = await fetch(`${BASE_URL}/health`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, 'ok');
      assert.equal(body.service, 'void-api');
      assert.ok(typeof body.timestamp === 'string');
    });

    await check('GET /subscriptions devuelve un array', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.ok(Array.isArray(body));
    });

    await check('GET /subscriptions/:id inexistente devuelve 404', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/id-que-no-existe`);
      assert.equal(res.status, 404);
    });

    await check('GET /ruta-inexistente devuelve 404', async () => {
      const res = await fetch(`${BASE_URL}/ruta-inexistente`);
      assert.equal(res.status, 404);
    });

    await check('CORS rechaza origen no autorizado con 403', async () => {
      const res = await fetch(`${BASE_URL}/health`, {
        headers: { Origin: 'https://origen-no-permitido.example' },
      });
      assert.equal(res.status, 403);
    });

    await check('POST /subscriptions con JSON mal formado devuelve 400', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{json-invalido',
      });
      assert.equal(res.status, 400);
    });

    await check('POST /subscriptions invalido devuelve 400 y errors por campo', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'A',
          category: 'invalida',
          price: 10.123,
          cycle: 'semanal',
          nextBillingDate: '2027-02-30',
          status: 'pendiente',
          notes: 'x'.repeat(201),
        }),
      });
      assert.equal(res.status, 400);
      const body = await res.json();
      assert.ok(body.errors);
      for (const field of [
        'name',
        'category',
        'price',
        'cycle',
        'nextBillingDate',
        'status',
        'notes',
      ]) {
        assert.ok(body.errors[field], `Falta error para ${field}`);
      }
    });

    await check('POST /subscriptions valido (coma decimal) devuelve 201', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Servicio QA',
          category: 'software',
          price: '12,50',
          cycle: 'mensual',
          nextBillingDate: '2027-04-15',
          status: 'activa',
          notes: '  Nota de prueba  ',
        }),
      });
      assert.equal(res.status, 201);
      const created = await res.json();
      assert.ok(created.id);
      assert.equal(created.name, 'Servicio QA');
      assert.equal(created.price, 12.5);
      assert.equal(created.notes, 'Nota de prueba');
      createdId = created.id;
    });

    await check('GET /subscriptions/:id devuelve la suscripcion creada', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/${createdId}`);
      assert.equal(res.status, 200);
      const item = await res.json();
      assert.equal(item.id, createdId);
    });

    await check('PATCH /subscriptions/:id/status invalido devuelve 400', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/${createdId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'desconocido' }),
      });
      assert.equal(res.status, 400);
    });

    await check('PATCH /subscriptions/:id/status valido devuelve 200', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/${createdId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'pausada' }),
      });
      assert.equal(res.status, 200);
      const updated = await res.json();
      assert.equal(updated.status, 'pausada');
    });

    await check('PUT /subscriptions/:id actualiza y elimina notas vacias', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/${createdId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Servicio QA Pro',
          category: 'productividad',
          price: 144,
          cycle: 'anual',
          nextBillingDate: '2027-05-01',
          status: 'activa',
          notes: '   ',
        }),
      });
      assert.equal(res.status, 200);
      const updated = await res.json();
      assert.equal(updated.name, 'Servicio QA Pro');
      assert.equal(updated.price, 144);
      assert.equal(updated.cycle, 'anual');
      assert.equal('notes' in updated, false);
    });

    await check('DELETE /subscriptions/:id devuelve 204', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/${createdId}`, {
        method: 'DELETE',
      });
      assert.equal(res.status, 204);
      deletedId = createdId;
      createdId = null;
    });

    await check('DELETE /subscriptions/:id ya eliminado devuelve 404', async () => {
      const res = await fetch(`${BASE_URL}/subscriptions/${deletedId}`, {
        method: 'DELETE',
      });
      assert.equal(res.status, 404);
    });

    console.log(`\nTodas las pruebas pasaron: ${passed}/${passed}`);
  } finally {
    if (createdId) {
      await fetch(`${BASE_URL}/subscriptions/${createdId}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
  }
}

runTests().catch((error) => {
  console.error('\nFallo en la bateria de pruebas:', error.message);
  process.exitCode = 1;
});