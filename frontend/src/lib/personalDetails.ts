/** Takes out email addresses, links and long numbers before a question is kept. */
export function withoutPersonalDetails(text: string): string {
  return text
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/\bhttps?:\/\/\S+/gi, '[link]')
    .replace(/\+?\d[\d\s().-]{6,}\d/g, '[number]')
    .trim()
    .slice(0, 500);
}
