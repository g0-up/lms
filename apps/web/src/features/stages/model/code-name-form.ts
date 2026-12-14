import { z } from "zod";

/** "Tạo chặng"/"Tạo khóa học" values: both fields required, the code trimmed and uppercased. */
export function codeNameSchema(requiredMessage: string) {
  return z.object({
    code: z
      .string()
      .trim()
      .min(1, requiredMessage)
      .transform((code) => code.toUpperCase()),
    name: z.string().trim().min(1, requiredMessage),
  });
}

export type CodeNameValues = z.input<ReturnType<typeof codeNameSchema>>;
export type CodeNameOutput = z.output<ReturnType<typeof codeNameSchema>>;

/** The code as the server would store it, to compare against a code it refused. */
export const normalizeCode = (code: string) => code.trim().toUpperCase();

/** Longest stage or course code the server accepts (`^[A-Z0-9][A-Z0-9_-]{1,19}$`). */
const MAX_CODE_LENGTH = 20;

/**
 * Code suggested from a Vietnamese name: diacritics dropped, uppercased, words joined by "-",
 * kept to whole words within the server's length limit. May be empty or a single character
 * (a name of symbols, a one-letter name); the server still validates the code that is sent.
 */
export function suggestCode(name: string): string {
  const words = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "D")
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);
  let code = "";
  for (const word of words) {
    const next = code ? `${code}-${word}` : word;
    if (next.length > MAX_CODE_LENGTH) break;
    code = next;
  }
  return code || (words[0] ?? "").slice(0, MAX_CODE_LENGTH);
}
