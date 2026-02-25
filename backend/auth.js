const express = require("express");
const router = express.Router();
const pool = require("./db");
const bcrypt = require("bcrypt");

router.post("/register", async (req, res) => {

  try {

    const { firstname, lastname, email, password } = req.body;

    if (!firstname || !lastname || !email || !password) {

      return res.status(400).json({

        message: "All fields required"

      });

    }

    const user = await pool.query(

      "SELECT * FROM users WHERE email=$1",

      [email]

    );

    if (user.rows.length > 0) {

      return res.status(400).json({

        message: "Email already exists"

      });

    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(

      `INSERT INTO users
      (firstname, lastname, email, password)
      VALUES ($1,$2,$3,$4)`,

      [firstname, lastname, email, hashedPassword]

    );

    res.status(201).json({

      message: "User registered successfully"

    });

  }

  catch (error) {

    console.log(error);

    res.status(500).json({

      message: "Server error"

    });

  }

});

module.exports = router;