// Creates a token - generate token helper function runs Once, at register, login or Google login and sets the token in a httpOnly cookie, 
// so it can't be accessed by client-side JS (helps prevent XSS attacks)

import jwt from "jsonwebtoken"

// read the secret once and fail fast at startup if it's missing
// (process.env values are typed string | undefined, jwt.sign needs a real string)
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not set");
}

// expiresIn only accepts values like "7d", "15m", "1h" or a number of seconds.
// TS can't know what's in .env, so the JSDoc cast tells it "trust me, this is a valid expiresIn value"
const JWT_EXPIRES_IN = /** @type {import("jsonwebtoken").SignOptions["expiresIn"]} */ (
  process.env.JWT_EXPIRES_IN || "7d" // default to 7 days if not set in env
);

const cookieOptions = {
    httpOnly:true,
    secure:process.env.NODE_ENV==="production", // only send cookie over HTTPS in production
    sameSite:"strict", // only send cookie to same site, helps prevent CSRF attacks
}
const generateToken = (userId, res) => {
  const payload = { id: userId };
  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  // read the expiry jwt.sign wrote into token and use it to set the cookie expiry, so the cookie and token expire at the same time
  // { json: true } tells decode to return an object (JwtPayload | null), not string | object | null
  const decoded = jwt.decode(token, { json: true });
  if (!decoded?.exp) {
    throw new Error("Failed to read token expiry");
  }
  const { exp } = decoded;

  // set the token in the httpOnly cookie, so it can't be accessed by client-side JS (helps prevent XSS attacks)
  res.cookie("tasktracker_jwt",token,{
    ...cookieOptions,
    expires:new Date(exp * 1000)
  })

    return token
}

export { generateToken , cookieOptions}




// 	signToken (helper)	-requireAuth (middleware)
// Job	Creates a token-	Checks a token
// When it runs	Once, at register, login or Google login	On every request to a protected route
// Signature	signToken(userId) returns a string	(req, res, next)
// Who calls it	Your handler code	Express, as part of the route
// Folder	src/auth/utils/	src/auth/middleware/
// Middleware is any function with the shape (req, res, next) that Express runs before your handler. It either stops the request by sending a response, or passes it on with next(). Your rate limiters are middleware too, which is why they sit between the path and the handler:


// router.post("/login", loginLimiter, loginHandler);
// //                    ^ middleware  ^ handler
// The two JWT pieces work as a pair:


// Login:            loginHandler ──calls──► signToken(user.id) ──► token sent to client

// Later requests:   GET /api/tasks  (Authorization: Bearer <token>)
//                      │
//                      ▼
//                   requireAuth  ── jwt.verify() fails? ──► 401, stop
//                      │ ok → req.user = { id }, next()
//                      ▼
//                   tasksHandler  (uses req.user.id)
// signToken creates the token at login. requireAuth checks it on every request after that. You'll write requireAuth in step 8, after login works.












// Your cookie is set to expire at the same moment as the token, so this is the sequence after 7 days:


// Day 0   login → cookie "jwt" set, expires in 7 days
// Day 7   browser deletes the cookie automatically
//         next request → no cookie sent
//         requireAuth → no token → 401 Unauthorized
//         frontend sees 401 → redirects to the login page
//         user logs in again → new 7-day token
// If an expired token still arrives somehow, for example from Postman or a client that ignores cookie expiry, jwt.verify() throws a TokenExpiredError and your middleware returns 401 anyway. The exp time inside the token is enforced by the server, not just the browser.

// So with your current setup, the user is logged out and has to log in again. Nothing renews the token automatically.

// Ways to handle it:

// Approach	How it works	Trade-off
// Single token (what you have)	One 7-day token, then log in again	Simple. A stolen token works until it expires, because a JWT can't be cancelled early
// Sliding expiry	Issue a fresh token on activity, for example when less than a day is left	Active users stay logged in, at the cost of a little extra code in the middleware
// Access + refresh tokens	A short access token (15 minutes) plus a long refresh token (7–30 days) stored in the database. When the access token expires, the frontend calls /api/auth/refresh for a new one	What most production apps do. Logout can revoke the refresh token in the database, which limits how long a stolen access token is useful. Takes the most work
// Why expiry matters for security: a JWT is valid until it expires, even after logout. Your logout clears the cookie in that browser, but if someone had copied the token, it still works until exp. Short expiry limits that window, and refresh tokens let you keep the short expiry without making users log in constantly.

// For now: keep the single 7-day token while you build login, the middleware and Google login. Refresh tokens are a good upgrade once everything works.

// Your updated export { generateToken, cookieOptions } is right. Logout will need 