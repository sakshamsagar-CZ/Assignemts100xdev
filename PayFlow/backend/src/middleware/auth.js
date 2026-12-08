import { verifyAccessToken } from "../modules/auth/token.service.js";

export function authenticate(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ success: false, message: "Authentication required", code: "UNAUTHORIZED" });
    req.auth = verifyAccessToken(token);
    next();
  } catch { return res.status(401).json({ success: false, message: "Invalid or expired access token", code: "UNAUTHORIZED" }); }
}

export function adminOnly(req, res, next) {
  if (req.auth?.role !== "ADMIN") return res.status(403).json({ success: false, message: "Administrator access required", code: "FORBIDDEN" });
  next();
}
