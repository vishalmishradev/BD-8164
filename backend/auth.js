const express = require("express");
const router = express.Router();
const pool = require("./db");
const bcrypt = require("bcrypt");

router.post("/register", async (req, res) => {
  try {
    const { firstname, lastname, email, password } = req.body;

    if (!firstname || !lastname || !email || !password) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    const user = await pool.query(
      "SELECT * FROM users WHERE email=$1",

      [email],
    );

    if (user.rows.length > 0) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users
      (firstname, lastname, email, password)
      VALUES ($1,$2,$3,$4)`,

      [firstname, lastname, email, hashedPassword],
    );

    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password required",
      });
    }
    const user = await pool.query("SELECT * FROM users WHERE email=$1", [
      email,
    ]);
    if (user.rows.length === 0) {
      return res.status(400).json({
        message: "User not found",
      });
    }
    const validPassword = await bcrypt.compare(password, user.rows[0].password);

    if (!validPassword) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.rows[0].id,
        firstname: user.rows[0].firstname,
        lastname: user.rows[0].lastname,
        email: user.rows[0].email,
      },
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

router.get("/users", async (req, res) => {
  try {
    const users = await pool.query(
      "SELECT id, firstname, lastname, email FROM users ORDER BY id ASC",
    );

    res.status(200).json({
      message: "Users fetched successfully",
      data: users.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

router.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { firstname, lastname } = req.body;

    // check required fields
    if (!firstname || !lastname) {
      return res.status(400).json({
        message: "Firstname and Lastname required",
      });
    }

    // check user exists
    const user = await pool.query("SELECT * FROM users WHERE id=$1", [id]);

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // update user
    const updatedUser = await pool.query(
      `UPDATE users
       SET firstname=$1, lastname=$2
       WHERE id=$3
       RETURNING id, firstname, lastname, email`,

      [firstname, lastname, id],
    );

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser.rows[0],
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await pool.query("SELECT * FROM users WHERE id=$1", [id]);

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    await pool.query("DELETE FROM users WHERE id=$1", [id]);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;
