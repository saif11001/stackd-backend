import { Prisma } from "@prisma/client";

export class AppError extends Error {
    constructor(message, status = 500) {
        super(message);
        this.status = status;
    }
}

export const notFound = (req, res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, next) => {
    let status = err.status || 500;
    let message = err.message;

    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            status = 409;
            message = `Duplicate value for: ${err.meta?.target ?? "unique field"}`;
        } else if (err.code === "P2025") {
            status = 404;
            message = "Record not found";
        } else if (err.code === "P2003") {
            status = 409;
            message = "Related record not found or still in use";
        } else {
            status = 400;
            message = "Invalid request";
        }
    } else if (err instanceof Prisma.PrismaClientValidationError) {
        status = 400;
        message = "Invalid data";
    } else if (err.type === "entity.parse.failed") {
        status = 400;
        message = "Invalid JSON";
    }

    if (status >= 500) {
        console.error(err);
        message = "Internal server error";
    }

    res.status(status).json({ message });
};