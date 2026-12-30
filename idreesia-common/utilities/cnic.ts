/**
 * A typed CNIC as it is stored (XXXXX-XXXXXXX-X), however it was punctuated.
 * Returns null if it doesn't have 13 digits.
 */
export const toCnic = (input: string | null | undefined): string | null => {
  const text = (input ?? '').trim();
  if (!/^[\d\s-]+$/.test(text)) return null;
  const digits = text.replace(/\D/g, '');
  if (digits.length !== 13) return null;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
};
