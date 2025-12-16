const { authenticatedUsers } = require("../services/authService");

const STATIC_TOKEN = process.env.STATIC_TOKEN || "42";
const publicUrls = new Set(["/", "/hello", "/authenticate", "/register"]);

function extractToken(req) {
  if (req.headers.authorization) {
    const [scheme, value] = req.headers.authorization.split(" ");
    if (value) {
      return /^Bearer$/i.test(scheme) ? value : req.headers.authorization;
    }
  }

  if (req.headers.token) {
    return req.headers.token;
  }

  return null;
}

function firewall(req, res, next) {
  if (publicUrls.has(req.path)) {
    return next();
  }

  const token = extractToken(req);
  if (!token) {
    return res.status(403).json({ message: "Token requis" });
  }

  if (token === STATIC_TOKEN) {
    req.user = { email: "static-token-user" };
    return next();
  }

  const authenticatedUser = authenticatedUsers[token];
  if (!authenticatedUser) {
    return res.status(403).json({ message: "Token invalide" });
  }

  req.user = authenticatedUser;
  return next();
}

module.exports = { firewall, extractToken, publicUrls };
