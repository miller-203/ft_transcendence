const app = require("./app");
const { createAdmin } = require("./config/Set.admin");
const { expireInactiveUsers } = require("./services/presence.service");

// Start the backend server on the configured port.
const PORT = process.env.PORT;

async function startServer() {
    try {
        await createAdmin();
        const presenceTimer = setInterval(() => {
            expireInactiveUsers().catch((error) => console.error("Presence cleanup failed:", error));
        }, 5_000);
        presenceTimer.unref();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
