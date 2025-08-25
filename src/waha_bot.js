const axios = require("axios");
const Config = require("./config");
const Database = require("./database_pg");

class WahaBot {
    constructor() {
        const config = new Config();
        this.axiosInstance = axios.create({
            baseURL: config.waha.baseUrl,
            auth: {
                username: config.waha.username,
                password: config.waha.password,
            },
        });

        this.userStates = new Map();
    }

    async initialize() {
        try {
            await Database.createTables();
            console.log("Database initialized successfully");
            return true;
        } catch (error) {
            console.error("Failed to initialize database:", error);
            return false;
        }
    }

    async sendMessage(to, message) {
        try {
            await this.axiosInstance.post("/api/sendText", {
                chatId: to,
                text: message,
            });
            return true;
        } catch (error) {
            console.error("Failed to send message:", error);
            return false;
        }
    }

    async handleMessage(message) {
        const { from, body } = message;
        const userState = this.userStates.get(from) || "INITIAL";

        switch (userState) {
            case "INITIAL":
                await this.sendMessage(from, config.BOT_CONFIG.welcomeMessage);
                this.userStates.set(from, "WAITING_CHOICE");
                break;

            case "WAITING_CHOICE":
                if (body === "1" || body.toLowerCase() === "laporan masalah") {
                    await this.sendMessage(
                        from,
                        "Silakan tuliskan laporan Anda. Format: [Deskripsi]\n[Lokasi]\n\nJangan lupa untuk melampirkan gambar setelah mengirim laporan."
                    );
                    this.userStates.set(from, "WAITING_REPORT");
                } else if (body === "2" || body.toLowerCase() === "informasi") {
                    await this.sendMessage(
                        from,
                        "Silakan tuliskan informasi apa yang Anda butuhkan:"
                    );
                    this.userStates.set(from, "WAITING_INFO_QUERY");
                } else {
                    await this.sendMessage(
                        from,
                        "Pilihan tidak valid. Silakan pilih:\n1. Laporan Masalah\n2. Informasi"
                    );
                }
                break;

            case "WAITING_REPORT":
                const [description, location] = body.split("\n");
                if (!description || !location) {
                    await this.sendMessage(
                        from,
                        "Format laporan tidak valid. Silakan tuliskan dengan format:\n[Deskripsi]\n[Lokasi]"
                    );
                    return;
                }

                const reportId = await Database.createReport(
                    from,
                    description,
                    location,
                    null
                );
                await this.sendMessage(
                    from,
                    `Laporan Anda telah diterima dengan ID: ${reportId}\nSilakan kirim gambar untuk melengkapi laporan.`
                );
                this.userStates.set(from, "WAITING_IMAGE");
                this.userStates.set(from + "_reportId", reportId);
                break;

            case "WAITING_IMAGE":
                if (message.hasMedia) {
                    const reportId = this.userStates.get(from + "_reportId");
                    // Handle image upload and update report
                    await this.sendMessage(
                        from,
                        "Laporan Anda telah lengkap dan akan segera diproses. Terima kasih!"
                    );
                    this.userStates.delete(from);
                    this.userStates.delete(from + "_reportId");
                } else {
                    await this.sendMessage(
                        from,
                        "Silakan kirim gambar untuk melengkapi laporan Anda."
                    );
                }
                break;

            case "WAITING_INFO_QUERY":
                const results = await Database.searchInformation(body);
                if (results.length > 0) {
                    const response = results
                        .map((info) => `${info.title}:\n${info.content}`)
                        .join("\n\n");
                    await this.sendMessage(from, response);
                } else {
                    await this.sendMessage(
                        from,
                        "Maaf, informasi yang Anda cari tidak ditemukan."
                    );
                }
                this.userStates.set(from, "INITIAL");
                break;
        }
    }

    async notifyReportStatus(reportId, status) {
        const report = await Database.getReport(reportId);
        if (report) {
            await this.sendMessage(
                report.user_phone,
                `Status laporan #${reportId} telah diperbarui menjadi: ${status}`
            );
        }
    }
}

module.exports = new WahaBot();