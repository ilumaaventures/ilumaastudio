const pagination = ({ totalItems, currentPage, pageSize }) => {};

test("pagination works correctly", () => {
  const totalItems = 100;
  const currentPage = 2;
  const pageSize = 10;
  const result = pagination({ totalItems, currentPage, pageSize });
  expect(result).toEqual({
    totalPages: 10,
    currentPage: 2,
    pageSize: 10,
    startIndex: 10,
    endIndex: 19,
  });
});
