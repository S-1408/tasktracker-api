import express from "express";
import {
  loginHandler,
  logoutHandler,
  registerHandler,
} from "../controller/authController.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// auth route
router.post("/register", registerLimiter, registerHandler);
router.post("/login", loginLimiter, loginHandler);
router.post("/logout", logoutHandler);
export default router;
