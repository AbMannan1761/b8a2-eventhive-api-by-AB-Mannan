import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate.middleware';
import { bookingController } from './booking.controller';
import { createBookingSchema } from './booking.validation';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize('attendee', 'organizer'),
  validateBody(createBookingSchema),
  bookingController.createBooking
);

router.get('/', authenticate, bookingController.getUserBookings);

router.patch('/:id/cancel', authenticate, bookingController.cancelBooking);

export const bookingRoutes = router;
