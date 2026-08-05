import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ROLES } from "../config/roles.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/** Maps a role to its frontend dashboard path */
function getRedirectPath(role) {
  switch (role) {
    case ROLES.ADMIN: return "/admin";
    case ROLES.EMPLOYEE: return "/employee";
    case ROLES.DRIVER: return "/driver";
    case ROLES.CUSTOMER: return "/customer";
    default: return "/";
  }
}

/** Serialise a User document into the public user object returned to clients */
function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    fullName: user.fullName || user.name,
    email: user.email,
    role: user.role,
    status: user.status || "active",
  };
}

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Name, email, and password are required" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "User already exists" });
    }

    await User.create({
      name,
      fullName: name,
      email,
      password,
      role: ROLES.CUSTOMER,       // always customer — role is never accepted from the body
      createdByAdmin: false,
      status: "active",
    });

    return res.status(201).json({ success: true, message: "User registered successfully" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to register user",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // Reject suspended / inactive accounts (only if status field is explicitly set)
    if (user.status && user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended. Please contact support.",
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return res.status(200).json({
      success: true,
      token,
      refreshToken,
      user: serializeUser(user),
      /** Frontend uses this to redirect without any role logic on the client */
      redirectTo: getRedirectPath(user.role),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to login user",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      user: serializeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load session",
    });
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const raw = req.body?.refreshToken;
    const refreshToken = typeof raw === "string" ? raw.trim() : "";
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "refreshToken is required",
      });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ success: false, message: "Server misconfiguration" });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
    }

    if (decoded.typ !== "refresh") {
      return res.status(401).json({ success: false, message: "Invalid refresh token" });
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    const token = generateAccessToken(user);
    const newRefresh = generateRefreshToken(user);

    return res.status(200).json({
      success: true,
      token,
      refreshToken: newRefresh,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to refresh session",
    });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: "Token is required" });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { email, name } = payload;

    if (!email) {
      return res.status(400).json({ success: false, message: "Google token did not contain an email" });
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Register the user automatically
      const randomPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-10);
      user = await User.create({
        name: name || email.split("@")[0],
        fullName: name || email.split("@")[0],
        email: email.toLowerCase(),
        password: randomPassword,
        role: ROLES.CUSTOMER,
        createdByAdmin: false,
        status: "active",
      });
    }

    if (user.status && user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account has been suspended. Please contact support.",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return res.status(200).json({
      success: true,
      token: accessToken,
      refreshToken,
      user: serializeUser(user),
      redirectTo: getRedirectPath(user.role),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Google login failed",
    });
  }
};

export const register = registerUser;
export const login = loginUser;
