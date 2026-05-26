import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(email: string) {
    const mockUserId = `usr_${Buffer.from(email).toString('hex').slice(0, 8)}`;
    const payload = { userId: mockUserId, email };
    
    return {
      token: this.jwtService.sign(payload),
      user_id: mockUserId,
      email,
    };
  }

  async register(email: string) {
    const mockUserId = `usr_${Buffer.from(email).toString('hex').slice(0, 8)}`;
    const payload = { userId: mockUserId, email };

    return {
      token: this.jwtService.sign(payload),
      user_id: mockUserId,
      email,
    };
  }
}
