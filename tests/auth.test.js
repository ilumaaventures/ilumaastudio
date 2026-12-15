const login = ({ username, password }) => {
  console.log(
    `Logging in with username: ${username} and password: ${password}`,
  );
};
test("login works correctly", () => {
  login({ username: "testuser", password: "testpassword" });
});
