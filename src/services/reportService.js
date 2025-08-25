const db = require("../database_pg");

class ReportService {
    async handleReport(from, message) {
        // Remove 'lapor' from the beginning
        const reportContent = message.substring(5).trim();

        if (!reportContent) {
            return `Silakan tuliskan laporan Anda dengan format:
lapor [deskripsi masalah]
[lokasi detail]

Contoh:
lapor jalan berlubang
di depan RT 01 RW 02`;
        }

        try {
            // Get user or create if not exists
            const user = await this.getOrCreateUser(from);

            // Create report
            const report = await this.createReport(user.id, reportContent);

            return `✅ Laporan diterima!

ID Laporan: #${report.id}
Status: Menunggu verifikasi

Silakan kirim foto untuk melengkapi laporan (opsional).
Ketik "status ${report.id}" untuk mengecek status laporan.`;
        } catch (error) {
            console.error("Report Error:", error);
            return "Maaf, terjadi kesalahan. Silakan coba lagi nanti.";
        }
    }

    async getOrCreateUser(phoneNumber) {
        // Implementation
    }

    async createReport(userId, content) {
        // Implementation
    }
}

module.exports = new ReportService();