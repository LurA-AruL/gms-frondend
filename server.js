const jsonServer = require("json-server");
const path = require("path");

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, "db.json"));
const middlewares = jsonServer.defaults({ static: "./" });

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Custom login endpoint
server.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).jsonp({ message: "Email and password required" });
  }

  const users = router.db.get("users").value();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).jsonp({ message: "Invalid credentials" });
  }

  // Return a fake token and user object (omit password)
  const { password: _p, ...userSafe } = user;
  return res.jsonp({ token: `fake-jwt-${Date.now()}`, user: userSafe });
});

// Forgot password endpoint (simple simulation)
server.post("/forgot", (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).jsonp({ message: "Email required" });

  const users = router.db.get("users").value();
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(404).jsonp({ message: "Email not found" });

  // In a real app you'd send an email. Here we simulate success.
  return res.jsonp({ message: "Password reset link sent to your email" });
});

// Fallback to default json-server router
server.use(router);

const PORT = process.env.API_PORT || 4000;
server.listen(PORT, () => {
  console.log(`JSON Server running on http://localhost:${PORT}`);
});
