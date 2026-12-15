const filterdata = (data, filter) => {
  return data.filter((item) => {
    return Object.keys(filter).every((key) => item[key] === filter[key]);
  });
};

test("filterdata work correctly", () => {
  const data = [
    { id: 1, name: "Alice", age: 25 },
    { id: 2, name: "Bob", age: 30 },
    { id: 3, name: "Charlie", age: 35 },
  ];
  const filter = { age: 30 };
  const result = filterdata(data, filter);
  expect(result).toEqual([{ id: 2, name: "Bob", age: 30 }]);
});
