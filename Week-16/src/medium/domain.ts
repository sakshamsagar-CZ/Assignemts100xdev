export interface User {
  firstName: string;
  lastName: string;
  email: string;
  age: number;
}

export function isAllowedDomain(user: User, domain: string): boolean {
  return user.email.toLowerCase().endsWith(domain.toLowerCase());
}
