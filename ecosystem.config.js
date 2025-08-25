module.exports = {
    apps: [{
            name: "si-karjo-bot",
            script: "index.js",
            cwd: "/home/vianziro/si-karjo",
            instances: 1,
            autorestart: true,
            watch: false,
            max_memory_restart: "1G",
            error_file: "/var/log/pm2/si-karjo-error.log",
            out_file: "/var/log/pm2/si-karjo-out.log",
            env: {
                NODE_ENV: "production",
                TZ: "Asia/Jakarta",
            },
            env_production: {
                NODE_ENV: "production",
            },
        },
        {
            name: "si-karjo-api",
            script: "src/api.js",
            cwd: "/home/vianziro/si-karjo",
            instances: 1,
            autorestart: true,
            watch: false,
            max_memory_restart: "512M",
            error_file: "/var/log/pm2/si-karjo-api-error.log",
            out_file: "/var/log/pm2/si-karjo-api-out.log",
            env: {
                NODE_ENV: "production",
                PORT: 3000,
                TZ: "Asia/Jakarta",
            },
        },
    ],
};