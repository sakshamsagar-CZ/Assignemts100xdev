export interface Vehicle {
  make: string;
  model: string;
  year: number;
  getDetails(): string;
}

export class Car implements Vehicle {
  constructor(public make: string, public model: string, public year: number) {}

  getDetails(): string {
    return `This is a ${this.year} ${this.make} ${this.model}.`;
  }
}
