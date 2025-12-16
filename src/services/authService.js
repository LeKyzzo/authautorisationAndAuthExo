const bcrypt = require("bcryptjs");
const { v4: uuid } = require("uuid");
const {
  findUserByEmail,
  newUserRegistered,
} = require("../repositories/inMemoryUserRepository");

const authenticatedUsers = {};

class InvalidCredentialsError extends Error {
  constructor() {
    super("Invalid credentials");
    this.name = "InvalidCredentialsError";
  }
}

class UserAlreadyExistsError extends Error {
  constructor() {
    super("User already exists");
    this.name = "UserAlreadyExistsError";
  }
}

async function checkCredentials(email, password) {
  const user = findUserByEmail(email);
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  return isValid ? user : null;
}

async function authenticate(email, password) {
  const user = await checkCredentials(email, password);
  if (!user) {
    throw new InvalidCredentialsError();
  }

  const token = uuid();
  authenticatedUsers[token] = { email: user.email };
  return token;
}

async function registerNewUser(email, password) {
  if (findUserByEmail(email)) {
    throw new UserAlreadyExistsError();
  }

  const passwordHash = await bcrypt.hash(password, 10);
  newUserRegistered(email, passwordHash);
  return { email };
}

function revokeToken(token) {
  delete authenticatedUsers[token];
}

module.exports = {
  authenticate,
  registerNewUser,
  checkCredentials,
  authenticatedUsers,
  revokeToken,
  InvalidCredentialsError,
  UserAlreadyExistsError,
};
