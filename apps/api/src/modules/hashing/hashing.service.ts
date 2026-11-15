import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

@Injectable()
export class HashingService {
  /**
   * Hache un mot de passe en clair avec Argon2id.
   */
  async hash(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id, // Variante recommandée par l'OWASP
      memoryCost: 19456, // 19 MiB (recommandation OWASP)
      timeCost: 2, // 2 itérations
      parallelism: 1, // 1 thread
    });
  }

  /**
   * Vérifie si un mot de passe en clair correspond au hachage stocké.
   */
  async verify(hash: string, plainPassword: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plainPassword);
    } catch {
      return false;
    }
  }
}
