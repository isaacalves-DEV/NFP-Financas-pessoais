"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const container_1 = require("./infrastructure/container");
const app_1 = require("./infrastructure/app");
async function main() {
    const { tokenService, controllers } = (0, container_1.buildContainer)();
    const app = (0, app_1.createApp)(tokenService, controllers);
    const port = Number(process.env.PORT ?? 3000);
    app.get("/", (req, res) => {
        res.json({
            status: "online",
            message: "NFP API funcionando 🚀"
        });
    });
    app.listen(port, () => {
        console.log(`🚀 NFP API running on http://localhost:${port}`);
        console.log(`   ENV: ${process.env.NODE_ENV ?? 'development'}`);
    });
}
main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
//# sourceMappingURL=main.js.map