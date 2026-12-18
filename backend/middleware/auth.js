import jwt from "jsonwebtoken";
import { findByEmail } from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    // Check cookie first, then Authorization header
    let token = req.cookies?.jwt;

    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
      }
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Try to find user in DB
    const user = await findByEmail(decoded.email);

    if (user) {
      req.user = user;
    } else {
      // Google users may not be in DB — use token data directly
      req.user = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
        loginMethod: decoded.loginMethod || "google"
      };
    }

    next();
  } catch (err) {
    res.status(401).json({ message: "Token invalid" });
  }
};

// Only a logged-in admin may continue (used on routes that change products, stores or orders)
export const adminOnly = (req, res, next) =>
  protect(req, res, () => {
    const em = String((req.user && req.user.email) || "").toLowerCase();
    if (req.user && (req.user.role === "admin" || ["akorganicsfoodpvtltd@gmail.com", "akoranicsfoodpvtltd@gmail.com"].includes(em))) return next();
    return res.status(403).json({ message: "Admin only" });
  });
