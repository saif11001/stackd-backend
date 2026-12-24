import crypto from "node:crypto";
import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const reservationInclude = {
    branch: { select: { name: true, address: true, phone: true } },
};

export const createReservationService = async ({ branchId, customerName, phone, guests, startsAt, notes }) => {
    const now = new Date();
    const start = new Date(startsAt);

    if (start <= now) {
        throw new AppError("Reservation time must be in the future", 400);
    }

    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: now } },
        data: { status: "EXPIRED" },
    });

    const reservation = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM Branch WHERE id = ${branchId} FOR UPDATE`;

        const branch = await tx.branch.findFirst({ where: { id: branchId, isActive: true } });
        if (!branch) {
            throw new AppError("Branch not found", 404);
        }

        const end = new Date(start.getTime() + branch.reservationMinutes * 60000);

        const cairo = Object.fromEntries(
            new Intl.DateTimeFormat("en-US", {
                timeZone: "Africa/Cairo",
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23",
            })
                .formatToParts(start)
                .map((p) => [p.type, p.value])
        );
        let startMinutes = Number(cairo.hour) * 60 + Number(cairo.minute);
        const [openHour, openMinute] = branch.openTime.split(":").map(Number);
        const [closeHour, closeMinute] = branch.closeTime.split(":").map(Number);
        const open = openHour * 60 + openMinute;
        let close = closeHour * 60 + closeMinute;

        if (close <= open) {
            close += 1440;
        }
        if (startMinutes < open && close > 1440) {
            startMinutes += 1440;
        }
        if (startMinutes < open || startMinutes + branch.reservationMinutes > close) {
            throw new AppError("The branch is closed at this time", 400);
        }

        const waiting = await tx.reservation.findFirst({
            where: { phone, status: "PENDING", expiresAt: { gt: now } },
            select: { id: true },
        });
        if (waiting) {
            throw new AppError("You already have a reservation waiting for its deposit", 409);
        }

        const tablesNeeded = Math.ceil(guests / branch.seatsPerTable);

        const busy = await tx.reservation.aggregate({
            _sum: { tablesNeeded: true },
            where: {
                branchId,
                startsAt: { lt: end },
                endsAt: { gt: start },
                OR: [{ status: "CONFIRMED" }, { status: "PENDING", expiresAt: { gt: now } }],
            },
        });

        if ((busy._sum.tablesNeeded ?? 0) + tablesNeeded > branch.capacity) {
            throw new AppError("No tables available at this time", 409);
        }

        const depositAmount = Math.round(guests * Number(branch.depositPerGuest) * 100) / 100;

        const created = await tx.reservation.create({
            data: {
                code: `RSV-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
                customerName,
                phone,
                guests,
                tablesNeeded,
                startsAt: start,
                endsAt: end,
                notes,
                depositAmount,
                status: depositAmount > 0 ? "PENDING" : "CONFIRMED",
                expiresAt: depositAmount > 0 ? new Date(now.getTime() + branch.holdMinutes * 60000) : null,
                branchId,
            },
            omit: { tablesNeeded: true },
            include: reservationInclude,
        });

        return created;
    });

    return reservation;
};

export const payReservationService = async ({ code, phone }) => {
    const now = new Date();

    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: now } },
        data: { status: "EXPIRED" },
    });

    const reservation = await prisma.reservation.findFirst({ where: { code, phone } });

    if (!reservation) {
        throw new AppError("Reservation not found", 404);
    }

    if (reservation.status === "EXPIRED") {
        throw new AppError("The hold on this reservation has expired", 400);
    }

    if (reservation.status !== "PENDING") {
        throw new AppError("This reservation is not waiting for a deposit", 400);
    }

    const paid = await prisma.reservation.updateMany({
        where: { id: reservation.id, status: "PENDING", expiresAt: { gt: now } },
        data: { depositPaid: true, status: "CONFIRMED", expiresAt: null },
    });

    if (paid.count === 0) {
        throw new AppError("The hold on this reservation has expired", 409);
    }

    const updated = await prisma.reservation.findUnique({
        where: { id: reservation.id },
        omit: { tablesNeeded: true },
        include: reservationInclude,
    });
    return updated;
};

export const trackReservationService = async ({ code, phone }) => {
    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: new Date() } },
        data: { status: "EXPIRED" },
    });

    const reservation = await prisma.reservation.findFirst({
        where: { code, phone },
        omit: { tablesNeeded: true },
        include: reservationInclude,
    });

    if (!reservation) {
        throw new AppError("Reservation not found", 404);
    }

    return reservation;
};

export const cancelReservationService = async ({ code, phone }) => {
    const now = new Date();

    await prisma.reservation.updateMany({
        where: { status: "PENDING", expiresAt: { lte: now } },
        data: { status: "EXPIRED" },
    });

    const reservation = await prisma.reservation.findFirst({ where: { code, phone } });

    if (!reservation) {
        throw new AppError("Reservation not found", 404);
    }

    if (reservation.status !== "PENDING" && reservation.status !== "CONFIRMED") {
        throw new AppError(`A ${reservation.status.toLowerCase()} reservation cannot be cancelled`, 400);
    }

    if (reservation.startsAt <= now) {
        throw new AppError("This reservation has already started", 400);
    }

    const cancelled = await prisma.reservation.updateMany({
        where: { id: reservation.id, status: reservation.status },
        data: { status: "CANCELLED" },
    });

    if (cancelled.count === 0) {
        throw new AppError("Reservation was changed, try again", 409);
    }

    const updated = await prisma.reservation.findUnique({
        where: { id: reservation.id },
        omit: { tablesNeeded: true },
        include: reservationInclude,
    });
    return updated;
};