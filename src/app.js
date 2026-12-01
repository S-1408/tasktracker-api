import express from "express";
import AuthRoutes from "./auth/routes/authRouter.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
const app = express();


// don't advertise "X-Powered-By: Express" to attackers
app.disable("x-powered-by");
// use helmet to set various HTTP headers for security and prevent common attacks like XSS, clickjacking, etc.
app.use(helmet()); 
// json middleware - read the request body when its JSON from client and put in to req.body, without it req.body will be undefined
// limit the body size so a huge payload can't tie up the server
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser())

//create a health route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// auth routes 
app.use("/api/auth", AuthRoutes);

// 404 - no route matched
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// central error handler - Express 5 sends errors thrown in async handlers here
// must have 4 params so Express knows it's an error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // malformed JSON body from express.json()
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body" });
  }
  // body bigger than the limit above
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body too large" });
  }
  // log the full error on the server, but never send stack traces / DB details to the client
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
