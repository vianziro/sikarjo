const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const winston = require("winston");
const toml = require("toml");
const fs = require("fs");
const path = require("path");

// Load config
const config = toml.parse(
    fs.readFileSync(path.join(__dirname, "../config.toml"), "utf-8")
);

// Setup logger
const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.File({ filename: "logs/error.log", level: "error" }),
        new winston.transports.File({ filename: "logs/combined.log" }),
    ],
});

if (process.env.NODE_ENV !== "production") {
    logger.add(
        new winston.transports.Console({
            format: winston.format.simple(),
        })
    );
}

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("combined"));

// Routes
app.use("/api", require("./routes/api"));
app.use("/webhook", require("./routes/webhook"));

// Error handling
app.use((err, req, res, next) => {
    logger.error(err.stack);
    res.status(500).send("Something broke!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
});

module.exports = app;