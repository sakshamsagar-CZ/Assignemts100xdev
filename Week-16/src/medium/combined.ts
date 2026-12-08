export type Product = { name: string; price: number };
export type DigitalProduct = { downloadLink: string };
export type FullProduct = Product & DigitalProduct;

export const fullProduct: FullProduct = {
  name: "E-book",
  price: 10,
  downloadLink: "https://example.com/ebook",
};
