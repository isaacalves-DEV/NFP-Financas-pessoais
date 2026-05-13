import bcrypt from 'bcryptjs';
import { IHashService } from '../../application/ports/services.ports';

export class BcryptHashService implements IHashService {
  constructor(private readonly rounds: number = 12) {}

  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.rounds);
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
