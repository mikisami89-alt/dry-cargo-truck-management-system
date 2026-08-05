export const allowRoles =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user?.role || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }

    return next();
  };

export const authorizeRoles = allowRoles;
