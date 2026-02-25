require("dotenv").config();
const cors = require("cors");
const { Client } = require("pg");
const express = require("express");
const app = express();

app.use(express.json());
app.use(cors());
const port = 3000;

const con = new Client({
  host:process.env.HOST,
  user: process.env.USER,
  port: process.env.PORT,
  password: process.env.PASSWORD,
  database:process.env.DATABASE,
});

con
  .connect()
  .then(() => {
    console.log("Db connected");
  })
  .catch((err) => {
    console.log("Error connecting to db: ", err);
  });

app.get("/", (req, res) => {
  return res.send("Welcome to my app");
});

app.post("/post", (req, res) => {
  const { name, id } = req.body;

  const insert_query = "INSERT INTO demotable (name, id) VALUES ($1, $2)";

  con.query(insert_query, [name, id], (err, result) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    return res.status(201).send("Successfully added");
  });
});

app.get("/fetchData", (req, res) => {
  const query = "SELECT * FROM demotable";

  con.query(query, (err, result) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    return res.status(200).json({
      message: "Data fetched successfully",
      data: result.rows,
    });
  });
});

app.get("/fetchById/:id", (req, res) => {
  const id = req.params.id;
  const fetch_query = "Select * from demotable where id = $1";
  con.query(fetch_query, [id], (err, result) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    return res.status(200).json({
      message: "Data fetched successfully",
      data: result.rows,
    });
  });
});

app.put("/update/:id", (req, res) => {
  const id = req.params.id;
  const name = req.body.name;

  const update_query = "Update demotable SET name=$1 where id =$2";

  con.query(update_query, [name, id], (err, result) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    return res.status(200).json({
      message: "Data updated successfully",
    });
  });
});

app.delete("/delete/:id", (req, res) => {
  const id = req.params.id;
  const query = "Delete from demotable where id = $1";
  con.query(query, [id], (err, result) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    return res.status(200).json({
      message: "Data deleted successfully",
    });
  });
});

app.listen(port, (err) => {
  console.log("Express is up and running on port:", port);
});
