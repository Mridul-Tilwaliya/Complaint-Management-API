import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { PasswordUtil } from '../utils/password.util';
import { JwtUtil } from '../utils/jwt.util';
import { AppError } from '../middlewares/error.middleware';
import { AuthResponse } from '../interfaces/auth.interface';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new AppError(400, 'User with this email already exists');
    }

    // Hash password
    const hashedPassword = await PasswordUtil.hash(password);

    // Create user
    const user = this.userRepository.create({
      name,
      email,
      password: hashedPassword,
      onboarding_stage: 0,
      onboarding_complete: false,
      stage_entered_at: new Date(),
    });

    await this.userRepository.save(user);

    // Generate JWT token
    const token = JwtUtil.sign({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
      },
      token,
    };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    // Find user
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await PasswordUtil.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError(401, 'Invalid email or password');
    }

    // Generate JWT token
    const token = JwtUtil.sign({
      userId: user.id,
      email: user.email,
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
      },
      token,
    };
  }
}