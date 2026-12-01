import express from "express";
import {
  loginHandler,
  logoutHandler,
  meHandler,
  registerHandler,
} from "../controller/authController.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// auth route
router.post("/register", registerLimiter, registerHandler);
router.post("/login", loginLimiter, loginHandler);
router.post("/logout", logoutHandler);
router.get("/me", requireAuth, meHandler); // protected route, requireAuth middleware will check for valid token and set req.user

export default router;



// GET /api/auth/me
//       │
//       ▼
// requireAuth (middleware)- who yo u are
//   1. Read the cookie "tasktracker_jwt"        → missing?  401 "Not authenticated"
//   2. jwt.verify(token, secret)                → fake or expired? 401 "Invalid or expired token"
//   3. Pull out the user id: req.user = { id }
//   4. next()  → move on to the handler
//       │
//       ▼
// meHandler - uses the result to fetch your details.
//   5. Look up the user in the DB by req.user.id → not found? 401 "User no longer exists"
//   6. Send back { id, name, email, createdAt }  (never passwordHash)

// Your JWT lives in an httpOnly cookie, so the frontend's JavaScript can't read it. That's on purpose: if an attacker ever got script into your page, they couldn't steal the token either.

// The downside is that the frontend can't tell on its own:

// whether anyone is logged in at all
// who that user is (their name and email)
// Picture a user who logged in yesterday and now refreshes the page. The cookie is still in the browser, but the React app starts empty and knows nothing. So the app asks the server:


// Frontend:  GET /api/auth/me      (the browser attaches the cookie automatically)
// Server:    200 { user: { id, name, email } }   → logged in, show the dashboard
//       or:  401 Not authenticated               → not logged in, show the login page