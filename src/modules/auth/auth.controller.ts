import { Request, Response } from 'express';
import { sendResponse } from '../../utils/sendResponse';
import { authService } from './auth.service';
import { LoginInput, SignupInput } from './auth.validation';

export const authController = {
  async signup(req: Request, res: Response): Promise<void> {
    const input = req.body as SignupInput;
    const user = await authService.signup(input);
    sendResponse(res, 201, 'User registered successfully', user);
  },

  async login(req: Request, res: Response): Promise<void> {
    const input = req.body as LoginInput;
    const result = await authService.login(input);
    sendResponse(res, 200, 'Login successful', result);
  },
};
