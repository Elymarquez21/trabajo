import crypto from 'node:crypto';

const N = 16384, KEYLEN = 64;

// scrypt con sal aleatoria (formato "sal:hash" en hex)
export function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, KEYLEN, { N }).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(plain, almacenado) {
  const [salt, hash] = almacenado.split(':');
  const calculado = crypto.scryptSync(plain, salt, KEYLEN, { N });
  return crypto.timingSafeEqual(calculado, Buffer.from(hash, 'hex'));
}

export const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');
export const codigo6 = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
export const iguales = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
