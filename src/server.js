const express = require("express");
const headerLogger = require("./middleware/headerLogger");
const { firewall, publicUrls } = require("./middleware/firewall");
const { authenticate, registerNewUser } = require("./services/authService");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(headerLogger);
app.use(firewall);

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "TP Autorisation & Authentification",
    publicRoutes: Array.from(publicUrls),
  });
});

app.get("/hello", (req, res) => {
  res.send("<h1>Hello</h1>");
});

app.get("/restricted1", (req, res) => {
  res.json({ message: "topsecret" });
});

app.get("/restricted2", (req, res) => {
  res.send("<h1>Admin space</h1>");
});

app.post("/authenticate", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email et mot de passe sont requis" });
    }

    const token = await authenticate(email, password);
    return res.json({ token });
  } catch (error) {
    if (error.name === "InvalidCredentialsError") {
      return res.status(403).json({ message: "Identifiants invalides" });
    }

    console.error("POST /authenticate failed", error);
    return res.status(500).json({ message: "Erreur interne" });
  }
});

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email et mot de passe sont requis" });
    }

    await registerNewUser(email, password);
    return res.status(201).json({ message: "Utilisateur inscrit" });
  } catch (error) {
    if (error.name === "UserAlreadyExistsError") {
      return res.status(409).json({ message: "Utilisateur deja inscrit" });
    }

    console.error("POST /register failed", error);
    return res.status(500).json({ message: "Erreur interne" });
  }
});

app.use((err, req, res, next) => {
  console.error("Unhandled error", err);
  res.status(500).json({ message: "Erreur interne" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
