import "dotenv/config"; // load environment variables from .env file first, before anything reads process.env
import app from "./app.js";
import { prisma } from "./db.js";

const PORT = process.env.PORT || 5001;
// listen the server
const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

//  SIGINT/SIGTERM: hang up before you leave
// the signal handler covers the end, so you need both.(SIGINT/SIGTERM inside the server.js file and singleton pattern inside the db.js file)
// this is the ONLY place that handles shutdown - db.js must not have its own handler, or it exits before in-flight requests finish

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return; // ignore a second Ctrl+C / repeated SIGTERM
  shuttingDown = true;
  console.log(`Received ${signal}. Closing server...`);

  // stop accepting new connections, let in-flight requests finish, then close the DB pool
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  // force exit after 10 seconds if requests hang - unref means that the timeout will not keep the Node.js event loop active
  setTimeout(() => {
    console.error("Forced shutdown after 10s timeout");
    process.exit(1);
  }, 10_000).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// crash loudly on bugs nothing caught, so the process manager (Docker/PM2/etc.) restarts a clean process
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  shutdown("unhandledRejection");
});
