export type Circle = { radius: number };
export type Rectangle = { width: number; height: number };
export type Shape = Circle | Rectangle;

export function getArea(shape: Shape): number {
  if ("radius" in shape) return Math.PI * shape.radius ** 2;
  if ("width" in shape && "height" in shape) return shape.width * shape.height;
  throw new Error("Invalid shape");
}
