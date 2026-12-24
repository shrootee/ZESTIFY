import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;

/**
 * Encrypts the whole OAuth session (client registration, PKCE state, tokens)
 * at rest on the server. Tokens never leave the backend.
 */
export class EncryptedSessionStore {
  constructor({ dataDir, encryptionKey }) {
    this.dataDir = dataDir;
    this.file = path.join(dataDir, 'swiggy-session.enc');
    this.key = encryptionKey;
    fs.mkdirSync(dataDir, { recursive: true });
  }

  read() {
    if (!fs.existsSync(this.file)) return {};
    try {
      const payload = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (payload.version !== 1 || !payload.iv || !payload.tag || !payload.ciphertext) {
        throw new Error('unexpected file format');
      }
      const decipher = crypto.createDecipheriv(ALGORITHM, this.key, Buffer.from(payload.iv, 'base64'));
      decipher.setAuthTag(Buffer.from(payload.tag, 'base64'));
      const plaintext = Buffer.concat([
        decipher.update(Buffer.from(payload.ciphertext, 'base64')),
        decipher.final(),
      ]).toString('utf8');
      return JSON.parse(plaintext);
    } catch {
      throw new Error(
        'Could not read the stored Swiggy session (.data/swiggy-session.enc). ' +
          'It may be corrupted or TOKEN_ENCRYPTION_KEY may have changed. ' +
          'Delete the file and re-authenticate via /api/swiggy/connect.',
      );
    }
  }

  write(data) {
    if (!data || Object.keys(data).length === 0) {
      this.clear();
      return;
    }
    const iv = crypto.randomBytes(IV_BYTES);
    const cipher = crypto.createCipheriv(ALGORITHM, this.key, iv);
    const ciphertext = Buffer.concat([
      cipher.update(JSON.stringify(data), 'utf8'),
      cipher.final(),
    ]);
    const payload = {
      version: 1,
      iv: iv.toString('base64'),
      tag: cipher.getAuthTag().toString('base64'),
      ciphertext: ciphertext.toString('base64'),
    };
    const serialized = JSON.stringify(payload);
    const tmp = `${this.file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tmp, serialized, { mode: 0o600 });

    // On Windows (especially inside OneDrive-synced folders), rename over an
    // existing file can transiently fail with EPERM/EACCES/EBUSY while an
    // indexer, antivirus, or sync client holds the destination open.
    const retryDelaysMs = [25, 50, 100, 200, 400];
    let renameError;
    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
      try {
        fs.renameSync(tmp, this.file);
        return;
      } catch (error) {
        renameError = error;
        if (!['EPERM', 'EACCES', 'EBUSY'].includes(error?.code)) break;
        if (attempt < retryDelaysMs.length) this.#sleepSync(retryDelaysMs[attempt]);
      }
    }

    // Fallback: write the destination in place if atomic replace stays blocked.
    try {
      fs.writeFileSync(this.file, serialized, { mode: 0o600 });
      fs.rmSync(tmp, { force: true });
    } catch (writeError) {
      fs.rmSync(tmp, { force: true });
      const error = new Error(
        `Failed to persist the encrypted Swiggy session file ` +
          `(rename: ${renameError?.code || 'unknown'}, direct write: ${writeError?.code || 'unknown'}).`,
      );
      error.cause = writeError;
      throw error;
    }
  }

  #sleepSync(ms) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  }

  update(mutator) {
    const data = this.read();
    const result = mutator(data);
    this.write(data);
    return result;
  }

  clear() {
    if (fs.existsSync(this.file)) fs.rmSync(this.file, { force: true });
  }
}
