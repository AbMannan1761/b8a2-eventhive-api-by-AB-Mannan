import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { eventController } from './event.controller';
import { createEventSchema, updateEventSchema } from './event.validation';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('organizer'),
  validateBody(createEventSchema),
  eventController.createEvent
);

router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

router.patch(
  '/:id',
  authenticate,
  validateBody(updateEventSchema),
  eventController.updateEvent
);

router.delete('/:id', authenticate, eventController.deleteEvent);

export const eventRoutes = router;
