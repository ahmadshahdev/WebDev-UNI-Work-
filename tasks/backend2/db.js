require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
	user: "postgres",
	host: "localhost",
	database: process.env.DB_name,
	password: process.env.DB_password,
	port: process.env.DB_port,
});

module.exports = pool;
