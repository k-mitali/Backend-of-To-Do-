const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/login", (req, res) => {
  const { user_name } = req.body;

  if (!user_name) {
    return res.status(400).json({ msg: "User name required" });
  }

  const sql = "SELECT * FROM users WHERE user_name = ?";

  db.query(sql, [user_name], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json({
      msg: "Login successful",
      user: result[0],
    });
  });
});


//  GET TASKS 
app.get("/tasks", (req, res) => {
  const user_id = req.query.user_id;

  const sql = "SELECT * FROM tasks WHERE user_id = ?";  // ✅ FIXED

  db.query(sql, [user_id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});


//  ADD TASK 
app.post("/tasks", (req, res) => {
  const { task, user_id, description, deadline, priority, is_active } = req.body;

  if (!task) return res.status(400).json({ msg: "Task required" });

  const sql = `
    INSERT INTO tasks 
    (task, user_id, description, deadline, priority, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(
    sql,
    [task, user_id, description, deadline || null, priority, is_active],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ msg: "Added" });
    }
  );
});


//  DELETE TASK 
app.delete("/tasks/:id", (req, res) => {
  db.query("DELETE FROM tasks WHERE task_id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ msg: "Deleted" });
  });
});


// UPDATE TASK
app.put("/tasks/:id", (req, res) => {
  const { task, is_active } = req.body;

  const fields = [];
  const values = [];

  if (task !== undefined) {
    fields.push("task = ?");
    values.push(task);
  }

  if (is_active !== undefined) {
    fields.push("is_active = ?");
    values.push(is_active);
  }

  fields.push("updated_at = NOW()");
  values.push(req.params.id);

  const sql = `UPDATE tasks SET ${fields.join(", ")} WHERE task_id = ?`;

  db.query(sql, values, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ msg: "Updated" });
  });
});


app.listen(3001, () => {
  console.log("Server running on port 3001");
});