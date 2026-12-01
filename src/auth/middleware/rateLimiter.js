// rate limit - limit the number of requests from a single IP address to prevent brute force attacks
// this is a simple in-memory rate limiter, for production use a distributed rate limiter like Redis or Memcached.
// the rate limiter is applied to the login route only, since that's where brute force attacks are most likely to occur.

import rateLimit from "express-rate-limit";

// login:strict , to stop password guessing attacks, limit to 5 requests per 15 minutes per IP address
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // 5 attempts per window per IP
  standardHeaders: "draft-8", // send RateLimit headers so clients know when to retry
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: true, // only count failed requests towards the limit
  message:{message:"Too many login attempts from this IP, please try again after 15 minutes"}
    
});

// register:looser, to stop spam signups, limit to 10 requests per 1 hours per IP address
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit:10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message:{message:"Too many accounts created from this IP, please try again after an hour"}
});
