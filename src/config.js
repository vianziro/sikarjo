const toml = require("toml");
const fs = require("fs");
const path = require("path");
const { DateTime } = require("luxon");

class Config {#
    config;

    constructor() {
        const configPath = path.join(__dirname, "../config.toml");
        const configContent = fs.readFileSync(configPath, "utf8");
        this.#config = toml.parse(configContent);
    }

    get app() {
        const base = this.#config["app"];
        return {
            name: base["name"],
            port: base["port"],
            environment: base["environment"],
            logLevel: base["log_level"],
        };
    }

    get botSetting() {
        const base = this.#config["bot_setting"];
        return {
            requestTimeout: base["request_timeout"],
            timezone: base["timezone"],
        };
    }

    get database() {
        const base = this.#config["database"];
        return {
            host: base["host"],
            port: base["port"],
            database: base["name"],
            user: base["username"],
            password: base["password"],
        };
    }

    get waha() {
        const base = this.#config["waha"];
        return {
            baseUrl: base["base_url"],
            apiKey: base["api_key"],
        };
    }

    get webhook() {
        const base = this.#config["webhook"];
        return {
            enabled: base["enabled"],
            token: base["token"],
            endpoint: base["endpoint"],
        };
    }

    get lang() {
        const base = this.#config["language"];
        return {
            bot_ready: base["bot_ready"],
        };
    }

    getMessage(parsed = {}) {
        const base = this.#config["message"];

        const messages = {
            welcome_message: base["welcome_message"],
            report_instruction: base["report_instruction"],
            report_received: base["report_received"]
                .replace("{report_id}", parsed.reportId || "#-")
                .replace("{date}", parsed.date || "-")
                .replace("{location}", parsed.location || "-"),
            report_complete: base["report_complete"].replace(
                "{report_id}",
                parsed.reportId || "#-"
            ),
            report_status_update: base["report_status_update"]
                .replace("{report_id}", parsed.reportId || "#-")
                .replace("{status}", parsed.status || "-")
                .replace("{date}", parsed.date || "-")
                .replace("{additional_notes}", parsed.additionalNotes || "-"),
            message_template: base["message_template"]
                .replace("{village_name}", parsed.villageName || "-")
                .replace("{message}", parsed.message || "-"),
            info_not_found: base["info_not_found"],
            info_found: base["info_found"]
                .replace("{title}", parsed.title || "-")
                .replace("{content}", parsed.content || "-"),
        };

        return messages;
    }
}

module.exports = Config;