export interface User {
  name: string;
  age: number;
  country: string;
}

export function filterUsersByCountry(users: User[], country: string): User[] {
  return users.filter(user => user.country === country);
}
