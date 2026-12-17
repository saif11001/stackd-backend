import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const loginService = async ({ email, password }) => {
    if (typeof email !== "string" || typeof password !== "string") {
        throw new AppError("Email and password are required", 400);
    }

    const admin = await prisma.admin.findUnique({
        where: { email: email.trim().toLowerCase() },
    });

    const isValid = admin && admin.isActive && (await bcrypt.compare(password, admin.passwordHash));

    if (!isValid) {
        throw new AppError("Invalid email or password", 401);
    }

    const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    });

    const { passwordHash, ...safeAdmin } = admin;

    return { token, admin: safeAdmin };
};