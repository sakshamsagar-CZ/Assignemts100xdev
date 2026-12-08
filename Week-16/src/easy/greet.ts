// Return a greeting containing the initials from every word in the supplied name.
export function greetWithInitials(name: string): string {
  const initials = name.trim().split(/\s+/).filter(Boolean).map(word => `${word[0].toUpperCase()}.`).join('');
  return `Hello, ${initials}`;
}
