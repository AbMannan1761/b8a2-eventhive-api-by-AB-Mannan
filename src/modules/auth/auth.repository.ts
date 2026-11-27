import { pool } from '../../config/db';
import { UserRole } from '../../types/express';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export type SafeUserRecord = Omit<UserRecord, 'password'>;

export const authRepository = {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const result = await pool.query<UserRecord>(
      `SELECT id, name, email, password, role, created_at, updated_at
       FROM users
       WHERE email = $1`,
      [email]
    );
    return result.rows[0] ?? null;
  },

  async createUser(data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }): Promise<SafeUserRecord> {
    const result = await pool.query<SafeUserRecord>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [data.name, data.email, data.password, data.role]
    );
    return result.rows[0];
  },
};
