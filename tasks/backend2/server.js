const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

//------------------------- Get All Students -----------------------------------

app.get("/api/students", async (req, res) => {
	try {
		const result = await pool.query(
			"SELECT * FROM student ORDER BY id ASC",
		);
		res.json(result.rows);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

//------------------------- Get 1 Student -----------------------------------

app.get("/api/students/:id", async (req, res) => {
	try {
		const { id } = req.params;
		const result = await pool.query("SELECT * FROM student WHERE id = $1", [
			id,
		]);
		res.json(result.rows[0]);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

//------------------------- Create New Student -----------------------------------

app.post("/api/students", async (req, res) => {
	try {
		const { name, age } = req.body;
		const result = await pool.query(
			"INSERT INTO student (name, age) VALUES ($1, $2) RETURNING *",
			[name, age],
		);
		res.json(result.rows[0]);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

//------------------------- Update A Student -----------------------------------

app.put("/api/students/:id", async (req, res) => {
	try {
		const { id } = req.params;
		const { name, age } = req.body;
		const result = await pool.query(
			"UPDATE student SET name = $1, age = $2 WHERE id = $3 RETURNING *",
			[name, age, id],
		);
		res.json(result.rows[0]);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

//------------------------- Delete A Student -----------------------------------

app.delete("/api/students/:id", async (req, res) => {
	try {
		const { id } = req.params;
		await pool.query("DELETE FROM student WHERE id = $1", [id]);
		res.json("Student Deleted");
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

const port = 5050;
app.listen(port, () => {
	console.log(`Server is listening on ${port}`);
}).on("error", (err) => {
	console.error("Failed to start server", err.message);
});
