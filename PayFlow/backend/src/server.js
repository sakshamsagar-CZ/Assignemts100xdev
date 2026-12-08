
import "dotenv/config";
import app from "./app.js";
import prisma from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Verify database connectivity before starting the server
    await prisma.$connect();

    console.log("Database connected successfully!");

    const server = app.listen(PORT, () => {
      console.log(`PayFlow API running on port ${PORT}`);
    });

    server.on("error", async (error) => {
      console.error("Server startup error:", error);
      await prisma.$disconnect();
      process.exit(1);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        await prisma.$disconnect();
        console.log("Database disconnected.");
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error("Failed to start PayFlow:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
