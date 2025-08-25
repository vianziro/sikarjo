const { Pool } = require("pg");
const Config = require("./config");
const config = new Config();

const pool = new Pool(config.database);

class Database {
    static async createTables() {
        const client = await pool.connect();
        try {
            // Buat tabel laporan
            await client.query(`
                CREATE TABLE IF NOT EXISTS reports (
                    id SERIAL PRIMARY KEY,
                    user_phone VARCHAR(20) NOT NULL,
                    description TEXT NOT NULL,
                    location TEXT,
                    image_url TEXT,
                    status VARCHAR(20) DEFAULT 'belum_teratasi',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);

            // Buat tabel informasi
            await client.query(`
                CREATE TABLE IF NOT EXISTS information (
                    id SERIAL PRIMARY KEY,
                    title VARCHAR(100) NOT NULL,
                    content TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);
        } finally {
            client.release();
        }
    }

    static async createReport(userPhone, description, location, imageUrl) {
        const client = await pool.connect();
        try {
            const result = await client.query(
                "INSERT INTO reports (user_phone, description, location, image_url) VALUES ($1, $2, $3, $4) RETURNING id", [userPhone, description, location, imageUrl]
            );
            return result.rows[0].id;
        } finally {
            client.release();
        }
    }

    static async updateReportStatus(reportId, status) {
        const client = await pool.connect();
        try {
            await client.query("UPDATE reports SET status = $1 WHERE id = $2", [
                status,
                reportId,
            ]);
            return true;
        } finally {
            client.release();
        }
    }

    static async getReport(reportId) {
        const client = await pool.connect();
        try {
            const result = await client.query("SELECT * FROM reports WHERE id = $1", [
                reportId,
            ]);
            return result.rows[0];
        } finally {
            client.release();
        }
    }

    static async searchInformation(query) {
        const client = await pool.connect();
        try {
            const result = await client.query(
                "SELECT * FROM information WHERE content ILIKE $1", [`%${query}%`]
            );
            return result.rows;
        } finally {
            client.release();
        }
    }
}

module.exports = Database;