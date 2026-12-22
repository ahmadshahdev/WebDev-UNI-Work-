const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Useful later when deploying to Neon / Supabase / Render
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// Log unexpected pool errors so the server doesn't silently fail
pool.on('error', (err) => {
    console.error('Unexpected PostgreSQL pool error:', err.message);
});

// Quick helper to verify connection when the server starts
const testConnection = async () => {
    try {
        const result = await pool.query('SELECT NOW()');
        console.log(`PostgreSQL connected at ${result.rows[0].now}`);
    } catch (err) {
        console.error('PostgreSQL connection failed:', err.message);
        process.exit(1);
    }
};

module.exports = {
    pool,
    testConnection,
};