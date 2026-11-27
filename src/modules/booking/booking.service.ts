import { JwtUserPayload } from '../../types/express';
import {
  BookingRecord,
  bookingRepository,
  UserBookingItem,
} from './booking.repository';
import { CreateBookingInput } from './booking.validation';

export const bookingService = {
  async createBooking(
    input: CreateBookingInput,
    user: JwtUserPayload
  ): Promise<BookingRecord> {
    return bookingRepository.createBookingWithLock({
      event_id: input.event_id,
      attendee_id: user.id,
      tickets_booked: input.tickets_booked,
    });
  },

  async getUserBookings(userId: number): Promise<UserBookingItem[]> {
    return bookingRepository.findByAttendeeId(userId);
  },

  async cancelBooking(
    bookingId: number,
    userId: number
  ): Promise<BookingRecord> {
    return bookingRepository.cancelBookingWithLock(bookingId, userId);
  },
};
