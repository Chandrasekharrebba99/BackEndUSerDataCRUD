const express = require("express");
const path = require("path");

const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const app = express();

app.use(express.json());
const port = 8080;

const dbPath = path.join(__dirname, "UserDataBase.db");

let db = null;

const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    app.listen(port, () => {
      console.log(`Server Running at http://localhost:${port}/`);
    });
  } catch (e) {
    console.log(`DB Error: ${e.message}`);
    process.exit(1);
  }
};
initializeDBAndServer();

app.post("/api/v1/say-hello", async (request, response) => {
  const { firstName, lastName } = request.body;

  if (typeof firstName !== "string" || typeof lastName !== "string" ||
      !firstName.trim() || !lastName.trim()) {
    return response.status(400).send("Your Inputs are Empty");
  }
  const dbUser = await db.get(
    "SELECT * FROM users WHERE first_name = ? AND last_name = ?",
    firstName, lastName
  );
  if (dbUser === undefined) {
    await db.run(
      "INSERT INTO users (first_name, last_name) VALUES (?, ?)",
      firstName, lastName
    );
    const message = { message: `Hi ${firstName}, Welome to Chatelon!` };
    response.status(200);
    response.send(message);
  } else {
    response.status(400);
    response.send("User already exists");
  }
});

app.get("/api/v1/names", async (req, res) => {
  const AllUsers = "SELECT * FROM users;";
  const dbResponse = await db.all(AllUsers);
  res.send(dbResponse);
});

app.get("/", (req, res) => {
  res.send("HElloworsl");
});

app.put("/api/v1/:id/", async (request, response) => {
  const { id } = request.params;
  const { firstName, lastName } = request.body;
  if (typeof firstName !== "string" || typeof lastName !== "string" ||
      !firstName.trim() || !lastName.trim()) {
    return response.status(400).send("Your Inputs are Empty");
  }
  const result = await db.run(
    "UPDATE users SET first_name = ?, last_name = ? WHERE id = ?",
    firstName, lastName, id
  );
  if (!result.changes) return response.status(404).send("User not found");
  response.send("User Details Updated");
});

app.delete("/api/v1/:id/", async (request, response) => {
  const result = await db.run(
    "DELETE FROM users WHERE id = ?", request.params.id
  );
  if (!result.changes) return response.status(404).send("User not found");
  response.send("Delete User");
});
