export function formatIdentifier(raw: string): string {
  const v = raw.trim();
  if (/[a-zA-Z@]/.test(v)) return v;
  const digits = v.replace(/\D/g, "");
  if (v.startsWith("+")) return "+" + digits;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return v;
}

export function tenDigits(raw: string): string {
  return raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10})/, "").slice(0, 10);
}
