const bcrypt = require("bcryptjs");

const registeredUsers = [];

function seedDefaultUsers() {
  const defaults = [
    { email: "admin@example.com", password: "admin123" },
    { email: "user@example.com", password: "user123" },
  ];

  defaults.forEach(({ email, password }) => {
    if (!registeredUsers.find((user) => user.email === email)) {
      const passwordHash = bcrypt.hashSync(password, 10);
      registeredUsers.push({ email, passwordHash });
    }
  });
}

seedDefaultUsers();

function getRegisteredUsers() {
  return registeredUsers;
}

function findUserByEmail(email) {
  return registeredUsers.find((user) => user.email === email);
}

function addUser({ email, passwordHash }) {
  if (findUserByEmail(email)) {
    const error = new Error("User already exists");
    error.name = "UserAlreadyExistsError";
    throw error;
  }

  registeredUsers.push({ email, passwordHash });
  return { email };
}

function newUserRegistered(email, passwordHash) {
  return addUser({ email, passwordHash });
}

module.exports = {
  getRegisteredUsers,
  findUserByEmail,
  addUser,
  newUserRegistered,
};
