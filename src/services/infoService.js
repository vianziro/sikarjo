const fs = require("fs");
const path = require("path");
const MarkdownIt = require("markdown-it");
const md = new MarkdownIt();

class InfoService {
    constructor() {
        this.infoPath = path.join(__dirname, "../../informasi");
    }

    async handleInfo(message) {
        const query = message.substring(4).trim().toLowerCase();

        if (!query) {
            return this.getInfoHelp();
        }

        try {
            const info = await this.findInfo(query);
            return info || "Maaf, informasi yang Anda cari tidak ditemukan.";
        } catch (error) {
            console.error("Info Error:", error);
            return "Maaf, terjadi kesalahan. Silakan coba lagi nanti.";
        }
    }

    async findInfo(query) {
        const files = fs.readdirSync(this.infoPath);

        for (const file of files) {
            if (file.endsWith(".md")) {
                const content = fs.readFileSync(
                    path.join(this.infoPath, file),
                    "utf-8"
                );
                if (this.matchesQuery(content, query)) {
                    // Convert markdown to plain text for WhatsApp
                    return md
                        .render(content)
                        .replace(/<[^>]*>/g, "") // Remove HTML tags
                        .replace(/&[^;]+;/g, ""); // Remove HTML entities
                }
            }
        }

        return null;
    }

    matchesQuery(content, query) {
        return content.toLowerCase().includes(query);
    }

    getInfoHelp() {
        return `*Informasi yang tersedia:*

1. Jam Kerja (ketik: info jam kerja)
2. Syarat KTP (ketik: info ktp)
3. Syarat KK (ketik: info kk)

Ketik "info [kata kunci]" untuk mencari informasi.`;
    }
}

module.exports = new InfoService();