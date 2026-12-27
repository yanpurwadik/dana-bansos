import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export function sama(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const tanda = (nilai: string, rahasia: string) =>
  createHmac("sha256", rahasia).update(nilai).digest("base64url");

export function buatState(rahasia: string): string {
  const acak = randomBytes(16).toString("base64url");
  return `${acak}.${tanda(acak, rahasia)}`;
}

export function stateSah(state: string, rahasia: string): boolean {
  const [acak, ttd] = state.split(".");
  return Boolean(acak && ttd) && sama(ttd, tanda(acak, rahasia));
}
