import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const transitions = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["COMPLETED", "NO_SHOW", "CANCELLED"],
    EXPIRED: [],
    CANCELLED: [],
    COMPLETED: [],
    NO_SHOW: [],
};

const reservationInclude = {
    branch: { select: { id: true, name: true, address: true } },
};

export const getReservationsService = async ({ status, branchId, date }) => {
    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: new Date() } },
        data: { status: "EXPIRED" },
    });

    let dayStart;
    let dayEnd;

    if (date) {
        const [year, month, day] = date.split("-").map(Number);
        const guess = Date.UTC(year, month - 1, day);
        const cairo = Object.fromEntries(
            new Intl.DateTimeFormat("en-US", {
                timeZone: "Africa/Cairo",
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23",
            })
                .formatToParts(new Date(guess))
                .map((p) => [p.type, p.value])
        );
        const offset =
            Date.UTC(+cairo.year, +cairo.month - 1, +cairo.day, +cairo.hour, +cairo.minute, +cairo.second) - guess;
        dayStart = new Date(guess - offset);
        dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    }

    const reservations = await prisma.reservation.findMany({
        where: {
            status,
            branchId,
            startsAt: date ? { gte: dayStart, lt: dayEnd } : undefined,
        },
        include: reservationInclude,
        orderBy: { startsAt: date ? "asc" : "desc" },
    });
    return reservations;
};

export const getReservationByIdService = async (id) => {
    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: new Date() } },
        data: { status: "EXPIRED" },
    });

    const reservation = await prisma.reservation.findUnique({
        where: { id },
        include: reservationInclude,
    });

    if (!reservation) {
        throw new AppError("Reservation not found", 404);
    }

    return reservation;
};

export const updateReservationService = async (id, { status, depositPaid }) => {
    const now = new Date();

    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: now } },
        data: { status: "EXPIRED" },
    });

    const reservation = await prisma.reservation.findUnique({ where: { id } });

    if (!reservation) {
        throw new AppError("Reservation not found", 404);
    }

    if (status !== undefined && !transitions[reservation.status].includes(status)) {
        throw new AppError(`Cannot change reservation from ${reservation.status} to ${status}`, 400);
    }

    if (depositPaid !== undefined && transitions[reservation.status].length === 0) {
        throw new AppError(`A ${reservation.status.toLowerCase()} reservation cannot be changed`, 400);
    }

    if ((status === "COMPLETED" || status === "NO_SHOW") && reservation.startsAt > now) {
        throw new AppError("This reservation has not started yet", 400);
    }

    const confirming =
        status === "CONFIRMED" || (status === undefined && depositPaid === true && reservation.status === "PENDING");

    const changed = await prisma.reservation.updateMany({
        where: { id, status: reservation.status },
        data: {
            status: confirming ? "CONFIRMED" : status,
            depositPaid,
            expiresAt: confirming ? null : undefined,
        },
    });

    if (changed.count === 0) {
        throw new AppError("Reservation was changed by someone else, try again", 409);
    }

    return getReservationByIdService(id);
};