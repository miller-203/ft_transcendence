const app = require("./app");
const { createAdmin } = require("./config/Set.admin");

// Start the backend server on the configured port.
const PORT = process.env.PORT || 8000;

async function startServer() {
    try {
        await createAdmin();

        app.listen(PORT, () => {
            console.log(`Backend listening on internal port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
