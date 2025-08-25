const axios = require("axios");
const Config = require("../config");

class WahaService {
    constructor() {
        const config = new Config();
        this.apiKey = config.waha.api_key;
        this.baseUrl = config.waha.base_url;
    }

    async sendMessage(to, message) {
        // Format nomor telepon jika perlu
        if (!to.includes('@c.us')) {
            to = to.replace(/^\+?62|^0/, '62') + '@c.us';
        }

        console.log('Original number:', to);
        console.log('Formatted message:', message);

        try {
            const url = `${this.baseUrl}/api/sendText`;
            const data = {
                chatId: to,
                text: message,
                session: 'default'
            };
            
            console.log('Sending message:', {
                url,
                headers: { 'X-Api-Key': this.apiKey },
                data
            });

            const response = await axios.post(url, data, {
                headers: {
                    'X-Api-Key': this.apiKey,
                    'Content-Type': 'application/json'
                }
            });
            
            console.log('WAHA Response:', response.data);
            return response.data;
        } catch (error) {
            console.error('WAHA Error:', error.response?.data || error.message);
            throw error;
        }
    }
}

module.exports = WahaService;