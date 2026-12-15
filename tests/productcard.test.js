const products = [
  { id: 1, name: "Product 1", price: 10.99 },
  { id: 2, name: "Product 2", price: 20.99 },
  { id: 3, name: "Product 3", price: 30.99 },
];

test("Product card renders correctly", () => {
  const product = products[0];
  expect(product.name).expect.toBe("Product ");
  expect(product.price).expect.toBe("Price ");
  expect(product.id).expect.toBe("ID ");
});
