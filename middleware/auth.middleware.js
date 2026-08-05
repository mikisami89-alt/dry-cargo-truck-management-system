import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: token is required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    if (!process.env.JWT_SECRET) {
      return res.status(401).json({ message: "Unauthorized: invalid token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.typ === "refresh") {
      return res.status(401).json({ message: "Unauthorized: use an access token" });
    }
    req.user = decoded;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Unauthorized: invalid token" });
  }
};

// Alias for compatibility
export const authenticate = protect;
