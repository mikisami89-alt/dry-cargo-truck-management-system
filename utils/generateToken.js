import jwt from "jsonwebtoken";

function requireSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return process.env.JWT_SECRET;
}

/** Short-lived API / Socket auth (default 7d — override with JWT_ACCESS_EXPIRES e.g. `12h`). */
export function generateAccessToken(user) {
  const expiresIn = process.env.JWT_ACCESS_EXPIRES?.trim() || "7d";
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      typ: "access",
    },
    requireSecret(),
    { expiresIn },
  );
}

/** Long-lived rotation token (default 30d). */
export function generateRefreshToken(user) {
  const expiresIn = process.env.JWT_REFRESH_EXPIRES?.trim() || "30d";
  return jwt.sign(
    {
      id: user._id.toString(),
      typ: "refresh",
    },
    requireSecret(),
    { expiresIn },
  );
}

/** @deprecated Use {@link generateAccessToken} */
export default function generateToken(user) {
  return generateAccessToken(user);
}
