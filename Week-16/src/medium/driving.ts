export interface DrivingUser { name: string; age: number }

export function isEligibleForDriving(user: DrivingUser): boolean {
  return user.age >= 16;
}
