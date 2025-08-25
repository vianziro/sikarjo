const wahaService = require("../services/wahaService");
const reportService = require("../services/reportService");
const infoService = require("../services/infoService");

async function handleWebhook(req, res) {
    try {
        console.log("Webhook received:", JSON.stringify(req.body, null, 2));

        // WAHA sends data in event and payload format
        const { event, payload } = req.body;

        // Only process message events
        if (event === "message") {
            // Extract message text from payload
            const from = payload.key.remoteJid;
            const message =
                payload.message ? .conversation ||
                payload.message ? .extendedTextMessage ? .text ||
                "";

            // Process incoming message
            const response = await processMessage(from, message);

            // Send response back to user
            if (response) {
                await wahaService.sendMessage(from, response);
            }
        }

        res.status(200).json({ status: "success" });
    } catch (error) {
        console.error("Webhook Error:", error);
        res.status(500).json({ status: "error", message: error.message });
    }
}

async function processMessage(from, message) {
    const command = message.toLowerCase().trim();

    if (command === "menu" || command === "help") {
        return getMainMenu();
    }

    if (command.startsWith("lapor")) {
        return reportService.handleReport(from, message);
    }

    if (command.startsWith("info")) {
        return infoService.handleInfo(message);
    }

    return 'Selamat datang di SI KARJO!\nKetik "menu" untuk melihat pilihan yang tersedia.';
}

function getMainMenu() {
    return `*SI KARJO - Menu Utama*

1. *Laporan Masalah*
   Ketik: lapor [isi laporan]
   Contoh: lapor jalan berlubang di RT 01

2. *Informasi*
   Ketik: info [kata kunci]
   Contoh: info jam kerja

3. *Status Laporan*
   Ketik: status [id laporan]
   Contoh: status 123

4. *Bantuan*
   Ketik: help`;
}

module.exports = {
    handleWebhook,
};