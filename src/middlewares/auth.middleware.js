import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { AppError } from "./error.middleware.js";

export const protect = async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        throw new AppError("Not authenticated", 401);
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch {
        throw new AppError("Invalid or expired token", 401);
    }

    const admin = await prisma.admin.findUnique({
        where: { id: payload.id },
        omit: { passwordHash: true },
    });

    if (!admin || !admin.isActive) {
        throw new AppError("Not authenticated", 401);
    }

    req.admin = admin;
    next();
};

export const restrictTo = (...roles) => (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
        throw new AppError("Forbidden", 403);
    }
    next();
};