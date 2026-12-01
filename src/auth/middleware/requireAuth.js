import jwt from "jsonwebtoken";

// read the secret once and fail fast at startup if it's missing
// (process.env values are typed string | undefined, jwt.verify needs a real string)
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not set");
}

export const requireAuth = (req, res, next) => {
  const token = req.cookies?.tasktracker_jwt;
  if (!token) return res.status(401).json({ message: "Not authenticated" });
  try {
    // pin the algorithm so a token signed another way is rejected
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof payload === "string" || !payload.id) {
      return res.status(401).json({ message: "Invalid token" });
    }
    req.user = { id: payload.id };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};