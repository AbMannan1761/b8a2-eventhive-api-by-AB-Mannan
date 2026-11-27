import { JwtUserPayload } from '../../types/express';
import { AppError } from '../../utils/AppError';
import {
  EventRecord,
  eventRepository,
  EventWithOrganizer,
} from './event.repository';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export const eventService = {
  async createEvent(
    input: CreateEventInput,
    user: JwtUserPayload
  ): Promise<EventRecord> {
    return eventRepository.create({
      ...input,
      organizer_id: user.id,
    });
  },

  async getAllEvents(search?: string): Promise<EventRecord[]> {
    return eventRepository.findAll(search);
  },

  async getEventById(id: number): Promise<EventWithOrganizer> {
    const event = await eventRepository.findByIdWithOrganizer(id);
    if (!event) {
      throw new AppError(404, 'Event not found');
    }
    return event;
  },

  async updateEvent(
    id: number,
    input: UpdateEventInput,
    user: JwtUserPayload
  ): Promise<EventRecord> {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Event not found');
    }

    if (user.role !== 'organizer' || existing.organizer_id !== user.id) {
      throw new AppError(403, 'Forbidden: You can only update your own events');
    }

    const updateFields: Record<string, string | number> = {};

    if (input.title !== undefined) updateFields.title = input.title;
    if (input.description !== undefined) updateFields.description = input.description;
    if (input.category !== undefined) updateFields.category = input.category;
    if (input.date !== undefined) updateFields.date = input.date;
    if (input.location !== undefined) updateFields.location = input.location;
    if (input.price !== undefined) updateFields.price = input.price.toFixed(2);

    if (input.total_seats !== undefined) {
      const sold = await eventRepository.getConfirmedTicketsSold(id);
      const newAvailableSeats = input.total_seats - sold;
      if (newAvailableSeats < 0) {
        throw new AppError(
          400,
          'Total seats cannot be less than tickets already sold'
        );
      }
      updateFields.total_seats = input.total_seats;
      updateFields.available_seats = newAvailableSeats;
    }

    const updated = await eventRepository.updateById(id, updateFields);
    if (!updated) {
      throw new AppError(404, 'Event not found');
    }
    return updated;
  },

  async deleteEvent(id: number, user: JwtUserPayload): Promise<void> {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Event not found');
    }

    if (user.role !== 'organizer' || existing.organizer_id !== user.id) {
      throw new AppError(403, 'Forbidden: You can only delete your own events');
    }

    const hasConfirmed = await eventRepository.hasConfirmedBookings(id);
    if (hasConfirmed) {
      throw new AppError(
        400,
        'Cannot delete event with confirmed bookings'
      );
    }

    await eventRepository.deleteById(id);
  },
};
