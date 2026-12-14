import "dotenv/config";
import app from "./app.js";
import prisma from "./config/prisma.js";

const port = process.env.PORT || 4000;

const start = async () => {
    try {
        await prisma.$connect();
        console.log("MySQL connected");

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

start();