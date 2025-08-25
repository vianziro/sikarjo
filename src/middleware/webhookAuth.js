const Config = require("../config");

function webhookAuth(req, res, next) {
    const config = new Config();
    const token = req.headers["x-api-key"];

    if (!token || token !== config.webhook.token) {
        console.log("Unauthorized webhook call. Token received:", token);
        return res.status(401).json({
            status: "error",
            message: "Unauthorized",
        });
    }

    next();
}

module.exports = webhookAuth;