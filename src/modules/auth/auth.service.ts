import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { authRepository, SafeUserRecord } from './auth.repository';
import { LoginInput, SignupInput } from './auth.validation';

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'attendee' | 'organizer';
  };
}

export const authService = {
  async signup(input: SignupInput): Promise<SafeUserRecord> {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw new AppError(409, 'Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
    return authRepository.createUser({
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: input.role,
    });
  },

  async login(input: LoginInput): Promise<LoginResponse> {
    const user = await authRepository.findByEmail(input.email);
    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password');
    }

    const signOptions: SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    };

    const token = jwt.sign(
      { id: user.id, role: user.role },
      env.JWT_SECRET,
      signOptions
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },
};
