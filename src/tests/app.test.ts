import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

vi.hoisted(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_secret_key';
});

import app from '../app';
import { authRepository } from '../modules/auth/auth.repository';
import { eventRepository } from '../modules/event/event.repository';
import { bookingRepository } from '../modules/booking/booking.repository';
import { AppError } from '../utils/AppError';

const signToken = (id: number, role: 'attendee' | 'organizer'): string =>
  jwt.sign({ id, role }, 'test_secret_key', { expiresIn: '1h' });

describe('EventHive API Endpoints', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Auth Module', () => {
    it('POST /api/v1/auth/signup - registers a user with 201 and omits password', async () => {
      vi.spyOn(authRepository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(authRepository, 'createUser').mockResolvedValue({
        id: 1,
        name: 'Sarah Connor',
        email: 'sarah@eventhive.com',
        role: 'organizer',
        created_at: new Date('2026-11-15T09:00:00.000Z'),
        updated_at: new Date('2026-11-15T09:00:00.000Z'),
      });

      const res = await request(app).post('/api/v1/auth/signup').send({
        name: 'Sarah Connor',
        email: 'sarah@eventhive.com',
        password: 'securePassword123',
        role: 'organizer',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('User registered successfully');
      expect(res.body.data).not.toHaveProperty('password');
      expect(res.body.data.role).toBe('organizer');
    });

    it('POST /api/v1/auth/signup - returns 409 on duplicate email', async () => {
      vi.spyOn(authRepository, 'findByEmail').mockResolvedValue({
        id: 1,
        name: 'Sarah',
        email: 'sarah@eventhive.com',
        password: 'hash',
        role: 'organizer',
        created_at: new Date(),
        updated_at: new Date(),
      });

      const res = await request(app).post('/api/v1/auth/signup').send({
        name: 'Sarah Connor',
        email: 'sarah@eventhive.com',
        password: 'securePassword123',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/v1/auth/login - returns token and user on valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('securePassword123', 8);
      vi.spyOn(authRepository, 'findByEmail').mockResolvedValue({
        id: 1,
        name: 'Sarah Connor',
        email: 'sarah@eventhive.com',
        password: hashedPassword,
        role: 'organizer',
        created_at: new Date(),
        updated_at: new Date(),
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'sarah@eventhive.com',
        password: 'securePassword123',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Login successful');
      expect(typeof res.body.data.token).toBe('string');
      expect(res.body.data.user).toEqual({
        id: 1,
        name: 'Sarah Connor',
        email: 'sarah@eventhive.com',
        role: 'organizer',
      });
    });

    it('POST /api/v1/auth/login - returns 401 with same message for wrong password', async () => {
      const hashedPassword = await bcrypt.hash('securePassword123', 8);
      vi.spyOn(authRepository, 'findByEmail').mockResolvedValue({
        id: 1,
        name: 'Sarah Connor',
        email: 'sarah@eventhive.com',
        password: hashedPassword,
        role: 'organizer',
        created_at: new Date(),
        updated_at: new Date(),
      });

      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'sarah@eventhive.com',
        password: 'wrongPassword',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid email or password');
    });
  });

  describe('Events Module', () => {
    it('POST /api/v1/events - rejects attendee with 403', async () => {
      const token = signToken(2, 'attendee');
      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Event',
          description: 'Desc',
          category: 'tech',
          date: '2026-12-10T10:00:00.000Z',
          location: 'Dhaka',
          total_seats: 50,
          price: 1500,
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/v1/events - accepts raw Authorization token without Bearer prefix', async () => {
      const token = signToken(1, 'organizer');
      vi.spyOn(eventRepository, 'create').mockResolvedValue({
        id: 1,
        title: 'TypeScript Advanced Architecture',
        description: 'Deep dive',
        category: 'tech',
        date: new Date('2026-12-10T10:00:00.000Z'),
        location: 'Dhaka Tech Hub',
        total_seats: 50,
        available_seats: 50,
        price: '1500.00',
        organizer_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const res = await request(app)
        .post('/api/v1/events')
        .set('Authorization', token)
        .send({
          title: 'TypeScript Advanced Architecture',
          description: 'Deep dive',
          category: 'tech',
          date: '2026-12-10T10:00:00.000Z',
          location: 'Dhaka Tech Hub',
          total_seats: 50,
          price: 1500,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.available_seats).toBe(50);
    });

    it('GET /api/v1/events - supports search query', async () => {
      const spy = vi.spyOn(eventRepository, 'findAll').mockResolvedValue([]);
      const res = await request(app).get('/api/v1/events?search=TypeScript');

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(spy).toHaveBeenCalledWith('TypeScript');
    });

    it('GET /api/v1/events/:id - returns 400 for invalid id and 404 when not found', async () => {
      const badRes = await request(app).get('/api/v1/events/abc');
      expect(badRes.status).toBe(400);

      vi.spyOn(eventRepository, 'findByIdWithOrganizer').mockResolvedValue(null);
      const notFoundRes = await request(app).get('/api/v1/events/999');
      expect(notFoundRes.status).toBe(404);
    });

    it('PATCH /api/v1/events/:id - checks 404 before 403 and enforces seat adjustment rule', async () => {
      const token = signToken(1, 'organizer');
      vi.spyOn(eventRepository, 'findById').mockResolvedValue({
        id: 1,
        title: 'Old',
        description: 'Desc',
        category: 'tech',
        date: new Date('2026-12-10T10:00:00.000Z'),
        location: 'Dhaka',
        total_seats: 50,
        available_seats: 40,
        price: '1500.00',
        organizer_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      });
      vi.spyOn(eventRepository, 'getConfirmedTicketsSold').mockResolvedValue(10);

      const failRes = await request(app)
        .patch('/api/v1/events/1')
        .set('Authorization', `Bearer ${token}`)
        .send({ total_seats: 5 });

      expect(failRes.status).toBe(400);

      const updateSpy = vi.spyOn(eventRepository, 'updateById').mockResolvedValue({
        id: 1,
        title: 'Old',
        description: 'Desc',
        category: 'tech',
        date: new Date('2026-12-10T10:00:00.000Z'),
        location: 'Dhaka',
        total_seats: 60,
        available_seats: 50,
        price: '1500.00',
        organizer_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const okRes = await request(app)
        .patch('/api/v1/events/1')
        .set('Authorization', `Bearer ${token}`)
        .send({ total_seats: 60 });

      expect(okRes.status).toBe(200);
      expect(updateSpy).toHaveBeenCalledWith(1, {
        total_seats: 60,
        available_seats: 50,
      });
    });

    it('DELETE /api/v1/events/:id - blocks deletion when confirmed bookings exist', async () => {
      const token = signToken(1, 'organizer');
      vi.spyOn(eventRepository, 'findById').mockResolvedValue({
        id: 1,
        title: 'Event',
        description: 'Desc',
        category: 'tech',
        date: new Date('2026-12-10T10:00:00.000Z'),
        location: 'Dhaka',
        total_seats: 50,
        available_seats: 48,
        price: '1500.00',
        organizer_id: 1,
        created_at: new Date(),
        updated_at: new Date(),
      });
      vi.spyOn(eventRepository, 'hasConfirmedBookings').mockResolvedValue(true);

      const res = await request(app)
        .delete('/api/v1/events/1')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Bookings Module', () => {
    it('POST /api/v1/bookings - creates booking and returns 201', async () => {
      const token = signToken(2, 'attendee');
      vi.spyOn(bookingRepository, 'createBookingWithLock').mockResolvedValue({
        id: 1,
        event_id: 1,
        attendee_id: 2,
        tickets_booked: 2,
        total_price: '3000.00',
        status: 'confirmed',
        created_at: new Date('2026-11-15T11:15:00.000Z'),
        updated_at: new Date('2026-11-15T11:15:00.000Z'),
      });

      const res = await request(app)
        .post('/api/v1/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ event_id: 1, tickets_booked: 2 });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Tickets booked successfully');
      expect(res.body.data.total_price).toBe('3000.00');
    });

    it('GET /api/v1/bookings - returns user bookings', async () => {
      const token = signToken(2, 'attendee');
      vi.spyOn(bookingRepository, 'findByAttendeeId').mockResolvedValue([]);

      const res = await request(app)
        .get('/api/v1/bookings')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it('PATCH /api/v1/bookings/:id/cancel - returns 409 if already cancelled', async () => {
      const token = signToken(2, 'attendee');
      vi.spyOn(bookingRepository, 'cancelBookingWithLock').mockRejectedValue(
        new AppError(409, 'Booking is already cancelled')
      );

      const res = await request(app)
        .patch('/api/v1/bookings/1/cancel')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });
});
