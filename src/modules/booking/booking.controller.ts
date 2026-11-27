import { Request, Response } from 'express';
import { parsePositiveIntId } from '../../utils/parseId';
import { sendResponse } from '../../utils/sendResponse';
import { bookingService } from './booking.service';
import { CreateBookingInput } from './booking.validation';

export const bookingController = {
  async createBooking(req: Request, res: Response): Promise<void> {
    const input = req.body as CreateBookingInput;
    const booking = await bookingService.createBooking(input, req.user!);
    sendResponse(res, 201, 'Tickets booked successfully', booking);
  },

  async getUserBookings(req: Request, res: Response): Promise<void> {
    const bookings = await bookingService.getUserBookings(req.user!.id);
    sendResponse(res, 200, 'Bookings retrieved successfully', bookings);
  },

  async cancelBooking(req: Request, res: Response): Promise<void> {
    const id = parsePositiveIntId(req.params.id, 'booking id');
    const booking = await bookingService.cancelBooking(id, req.user!.id);
    sendResponse(res, 200, 'Booking cancelled successfully', booking);
  },
};
