import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.LOG_LEVEL = 'silent';
process.env.STORAGE_PATH = join(tmpdir(), 'secure-file-e2e');
