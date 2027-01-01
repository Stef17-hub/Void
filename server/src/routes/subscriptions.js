import { Router } from 'express';
import {
  createSubscription,
  deleteSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  resetSubscriptions,
  updateSubscription,
  updateSubscriptionStatus,
} from '../data/store.js';
import {
  validateStatusInput,
  validateSubscriptionInput,
} from '../utils/validation.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const subscriptions = await getAllSubscriptions();
    return res.json(subscriptions);
  } catch (error) {
    return next(error);
  }
});

router.post('/reset', async (_req, res, next) => {
  try {
    const subscriptions = await resetSubscriptions();
    return res.json(subscriptions);
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const subscription = await getSubscriptionById(req.params.id);

    if (!subscription) {
      return res.status(404).json({
        message: 'Suscripción no encontrada.',
      });
    }

    return res.json(subscription);
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateSubscriptionInput(req.body);

    if (!data) {
      return res.status(400).json({
        message: 'Los datos de la suscripción no son válidos.',
        errors,
      });
    }

    const created = await createSubscription(data);
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { errors, data } = validateSubscriptionInput(req.body);

    if (!data) {
      return res.status(400).json({
        message: 'Los datos de la suscripción no son válidos.',
        errors,
      });
    }

    const updated = await updateSubscription(req.params.id, data);

    if (!updated) {
      return res.status(404).json({
        message: 'Suscripción no encontrada.',
      });
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { error, status } = validateStatusInput(req.body);

    if (error || !status) {
      const message = error ?? 'Estado inválido.';
      return res.status(400).json({
        message,
        errors: { status: message },
      });
    }

    const updated = await updateSubscriptionStatus(req.params.id, status);

    if (!updated) {
      return res.status(404).json({
        message: 'Suscripción no encontrada.',
      });
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await deleteSubscription(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: 'Suscripción no encontrada.',
      });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;