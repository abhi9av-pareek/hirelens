import pool from "../config/db.js";

export const createUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    const result = await pool.query(
      "INSERT INTO users (name, email, role) VALUES ($1, $2, $3) RETURNING *",
      [name, email, role],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      error: "Server Error",
    });
  }
};

export const getUsers = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users ORDER BY id DESC");

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      error: "Server Error",
    });
  }
};
