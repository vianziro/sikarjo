const Config = require("./src/config");
const wahaBot = require("./src/waha_bot");
const app = require("./src/app");

// Load config
const config = new Config();
const PORT = config.app.port || 3000;

app.listen(PORT, () => {
    console.log(
        `${config.app.name} server is running on port ${PORT} in ${config.app.environment} mode`
    );
});

async function main() {
    try {
        await wahaBot.initialize();
        console.log("SI KARJO Bot started successfully!");
    } catch (error) {
        console.error("Failed to start bot:", error);
        process.exit(1);
    }
}

main();