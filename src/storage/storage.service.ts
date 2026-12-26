import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

@Injectable()
export class StorageService {
  private readonly root: string;

  constructor(config: ConfigService) {
    this.root = resolve(config.get<string>('STORAGE_PATH') ?? './storage');
  }

  /** Guardamos el contenido con un nombre aleatorio y devuelve la llave */
  async save(content: Buffer): Promise<string> {
    const key = randomUUID();
    await mkdir(this.root, { recursive: true });
    await writeFile(join(this.root, key), content, { flag: 'wx' });
    return key;
  }

  async remove(key: string): Promise<void> {
    await rm(join(this.root, key), { force: true });
  }

  async read(key: string): Promise<Buffer> {
    return readFile(join(this.root, key));
  }
}
