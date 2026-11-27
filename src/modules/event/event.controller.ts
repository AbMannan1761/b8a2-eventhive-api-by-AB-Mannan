import { Request, Response } from 'express';
import { parsePositiveIntId } from '../../utils/parseId';
import { sendResponse } from '../../utils/sendResponse';
import { eventService } from './event.service';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export const eventController = {
  async createEvent(req: Request, res: Response): Promise<void> {
    const input = req.body as CreateEventInput;
    const event = await eventService.createEvent(input, req.user!);
    sendResponse(res, 201, 'Event created successfully', event);
  },

  async getAllEvents(req: Request, res: Response): Promise<void> {
    const rawSearch = req.query.search;
    const search = typeof rawSearch === 'string' ? rawSearch : undefined;
    const events = await eventService.getAllEvents(search);
    sendResponse(res, 200, 'Events retrieved successfully', events);
  },

  async getEventById(req: Request, res: Response): Promise<void> {
    const id = parsePositiveIntId(req.params.id, 'event id');
    const event = await eventService.getEventById(id);
    sendResponse(res, 200, 'Event retrieved successfully', event);
  },

  async updateEvent(req: Request, res: Response): Promise<void> {
    const id = parsePositiveIntId(req.params.id, 'event id');
    const input = req.body as UpdateEventInput;
    const updated = await eventService.updateEvent(id, input, req.user!);
    sendResponse(res, 200, 'Event updated successfully', updated);
  },

  async deleteEvent(req: Request, res: Response): Promise<void> {
    const id = parsePositiveIntId(req.params.id, 'event id');
    await eventService.deleteEvent(id, req.user!);
    sendResponse(res, 200, 'Event deleted successfully', null);
  },
};
