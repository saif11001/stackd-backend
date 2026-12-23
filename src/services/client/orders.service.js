import crypto from "node:crypto";
import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";
import { validateCouponService } from "./coupons.service.js";

const sizeInclude = {
    product: { select: { title: true, isActive: true } },
    recipeItems: { include: { ingredient: true } },
};

const sideInclude = {
    comboComponents: { include: { component: true } },
};

const orderInclude = {
    zone: { select: { name: true } },
    orderItems: {
        omit: { unitCost: true },
        include: {
            productSize: { select: { size: true, product: { select: { title: true, imageUrl: true } } } },
            orderItemIngredients: {
                omit: { unitCost: true },
                include: { ingredient: { select: { name: true, type: true, imageUrl: true } } },
            },
        },
    },
    orderSideItems: {
        omit: { unitCost: true },
        include: { sideItem: { select: { name: true, type: true, size: true } } },
    },
    orderOffers: { omit: { unitCost: true, unitGiftCost: true } },
};

export const createOrderService = async ({ customerName, phone, address, notes, zoneId, paymentMethod, couponCode, items, customItems, sideItems, offers }) => {
    items = items ?? [];
    customItems = customItems ?? [];
    sideItems = sideItems ?? [];
    offers = offers ?? [];

    if (items.length + customItems.length + sideItems.length + offers.length === 0) {
        throw new AppError("Order is empty", 400);
    }

    const now = new Date();
    const round = (n) => Math.round(n * 100) / 100;

    const cairo = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Africa/Cairo",
            weekday: "short",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        })
            .formatToParts(now)
            .map((p) => [p.type, p.value])
    );
    const cairoDay = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[cairo.weekday];
    const cairoMinutes = Number(cairo.hour) * 60 + Number(cairo.minute);
    const cairoOffset =
        Date.UTC(+cairo.year, +cairo.month - 1, +cairo.day, +cairo.hour, +cairo.minute, +cairo.second) -
        Math.floor(now.getTime() / 1000) * 1000;
    const startOfCairoDay = new Date(Date.UTC(+cairo.year, +cairo.month - 1, +cairo.day) - cairoOffset);

    const offerIds = [...new Set(offers.map((o) => o.offerId))];

    const [zone, offerRows, activeIngredients] = await Promise.all([
        prisma.deliveryZone.findFirst({ where: { id: zoneId, isActive: true } }),
        prisma.offer.findMany({ where: { id: { in: offerIds } }, include: { items: true, gifts: true } }),
        customItems.length > 0 ? prisma.ingredient.findMany({ where: { isActive: true } }) : [],
    ]);

    if (!zone) {
        throw new AppError("Delivery zone not found", 404);
    }

    const offerMap = new Map(offerRows.map((o) => [o.id, o]));
    const ingredientMap = new Map(activeIngredients.map((i) => [i.id, i]));

    const sizeIds = [
        ...new Set(
            [
                ...items.map((i) => i.productSizeId),
                ...offerRows.flatMap((o) => [...o.items, ...o.gifts].map((l) => l.productSizeId)),
            ].filter(Boolean)
        ),
    ];
    const sideIds = [
        ...new Set(
            [
                ...sideItems.map((s) => s.sideItemId),
                ...offerRows.flatMap((o) => [...o.items, ...o.gifts].map((l) => l.sideItemId)),
            ].filter(Boolean)
        ),
    ];

    const [sizes, sides] = await Promise.all([
        prisma.productSize.findMany({ where: { id: { in: sizeIds } }, include: sizeInclude }),
        prisma.sideItem.findMany({ where: { id: { in: sideIds } }, include: sideInclude }),
    ]);

    const sizeMap = new Map(
        sizes.map((s) => [
            s.id,
            { ...s, unitCost: s.recipeItems.reduce((sum, ri) => sum + Number(ri.ingredient.cost) * ri.quantity, 0) },
        ])
    );
    const sideMap = new Map(
        sides.map((s) => [
            s.id,
            {
                ...s,
                unitCost:
                    s.comboComponents.length > 0
                        ? s.comboComponents.reduce((sum, c) => sum + Number(c.component.cost) * c.quantity, 0)
                        : Number(s.cost),
            },
        ])
    );

    let subtotal = 0;
    let offersDiscount = 0;
    const orderItemsData = [];
    const orderSideItemsData = [];
    const orderOffersData = [];
    const sandwichUses = [];
    const sideUses = [];
    const ingredientNeeds = {};
    const sideNeeds = {};

    for (const item of items) {
        const size = sizeMap.get(item.productSizeId);
        if (!size || !size.product.isActive) {
            throw new AppError("Product not found", 404);
        }

        orderItemsData.push({
            productSizeId: size.id,
            quantity: item.quantity,
            unitPrice: Number(size.price),
            unitCost: round(size.unitCost),
        });
        subtotal += Number(size.price) * item.quantity;
        sandwichUses.push({ size, quantity: item.quantity });
    }

    const requiredIngredients = activeIngredients.filter((i) => i.isRequired);

    for (const custom of customItems) {
        const merged = {};
        for (const line of custom.ingredients) {
            merged[line.ingredientId] = (merged[line.ingredientId] ?? 0) + line.quantity;
        }

        let unitPrice = 0;
        let unitCost = 0;
        const lines = [];

        for (const [ingredientId, quantity] of Object.entries(merged)) {
            const ingredient = ingredientMap.get(ingredientId);
            if (!ingredient) {
                throw new AppError("Ingredient not found", 404);
            }
            if (quantity > ingredient.maxPerBurger) {
                throw new AppError(`Maximum ${ingredient.maxPerBurger} of ${ingredient.name} per burger`, 400);
            }

            unitPrice += Number(ingredient.price) * quantity;
            unitCost += Number(ingredient.cost) * quantity;
            lines.push({
                ingredientId,
                quantity,
                unitPrice: Number(ingredient.price),
                unitCost: Number(ingredient.cost),
            });
            ingredientNeeds[ingredientId] = {
                name: ingredient.name,
                quantity: (ingredientNeeds[ingredientId]?.quantity ?? 0) + quantity * custom.quantity,
            };
        }

        const missing = requiredIngredients.find((i) => !merged[i.id]);
        if (missing) {
            throw new AppError(`${missing.name} is required`, 400);
        }

        orderItemsData.push({
            productSizeId: null,
            quantity: custom.quantity,
            unitPrice: round(unitPrice),
            unitCost: round(unitCost),
            orderItemIngredients: { create: lines },
        });
        subtotal += unitPrice * custom.quantity;
    }

    const mergedSides = {};
    for (const s of sideItems) {
        mergedSides[s.sideItemId] = (mergedSides[s.sideItemId] ?? 0) + s.quantity;
    }

    for (const [sideItemId, quantity] of Object.entries(mergedSides)) {
        const side = sideMap.get(sideItemId);
        if (!side || !side.isActive) {
            throw new AppError("Side item not found", 404);
        }

        orderSideItemsData.push({
            sideItemId,
            quantity,
            unitPrice: Number(side.price),
            unitCost: round(side.unitCost),
        });
        subtotal += Number(side.price) * quantity;
        sideUses.push({ side, quantity });
    }

    const offerTotals = {};
    for (const entry of offers) {
        offerTotals[entry.offerId] = (offerTotals[entry.offerId] ?? 0) + entry.quantity;
    }

    for (const [offerId, totalQuantity] of Object.entries(offerTotals)) {
        const offer = offerMap.get(offerId);
        if (!offer || !offer.isActive) {
            throw new AppError("Offer not found", 404);
        }

        if ((offer.startsAt && offer.startsAt > now) || (offer.expiresAt && offer.expiresAt <= now)) {
            throw new AppError(`Offer "${offer.title}" is not available right now`, 400);
        }

        let activeDay = cairoDay;
        if (offer.startTime && offer.endTime) {
            const [startHour, startMinute] = offer.startTime.split(":").map(Number);
            const [endHour, endMinute] = offer.endTime.split(":").map(Number);
            const start = startHour * 60 + startMinute;
            const end = endHour * 60 + endMinute;

            let inside = false;
            if (start < end) {
                inside = cairoMinutes >= start && cairoMinutes < end;
            } else if (cairoMinutes >= start) {
                inside = true;
            } else if (cairoMinutes < end) {
                inside = true;
                activeDay = (cairoDay + 6) % 7;
            }

            if (!inside) {
                throw new AppError(`Offer "${offer.title}" is not available right now`, 400);
            }
        }

        const days = Array.isArray(offer.daysOfWeek) ? offer.daysOfWeek : [];
        if (days.length > 0 && !days.includes(activeDay)) {
            throw new AppError(`Offer "${offer.title}" is not available today`, 400);
        }

        if (offer.maxUses !== null && offer.usedCount + totalQuantity > offer.maxUses) {
            throw new AppError(`Offer "${offer.title}" usage limit reached`, 400);
        }

        if (offer.oncePerPhone) {
            if (totalQuantity > 1) {
                throw new AppError(`Offer "${offer.title}" can be ordered once only`, 400);
            }

            const usedBefore = await prisma.orderOffer.findFirst({
                where: { offerId, order: { phone, status: { not: "CANCELLED" } } },
                select: { id: true },
            });
            if (usedBefore) {
                throw new AppError(`You have already used offer "${offer.title}"`, 400);
            }
        }

        if (offer.maxUsesPerDay !== null) {
            const today = await prisma.orderOffer.aggregate({
                _sum: { quantity: true },
                where: {
                    offerId,
                    createdAt: { gte: startOfCairoDay },
                    order: { status: { not: "CANCELLED" } },
                },
            });
            if ((today._sum.quantity ?? 0) + totalQuantity > offer.maxUsesPerDay) {
                throw new AppError(`Offer "${offer.title}" daily limit reached`, 400);
            }
        }
    }

    for (const entry of offers) {
        const offer = offerMap.get(entry.offerId);
        const included = offer.type === "TIMED" ? offer.items.filter((i) => i.id === entry.offerItemId) : offer.items;

        if (included.length === 0) {
            throw new AppError(`Choose a sandwich from offer "${offer.title}"`, 400);
        }

        let basePrice = 0;
        let finalPrice = 0;
        let cost = 0;
        let giftCost = 0;

        for (const line of included) {
            const size = sizeMap.get(line.productSizeId);
            const side = line.sideItemId ? sideMap.get(line.sideItemId) : null;

            if (!size || !size.product.isActive || (line.sideItemId && (!side || !side.isActive))) {
                throw new AppError(`Offer "${offer.title}" is not available right now`, 409);
            }

            const unitPrice = Number(size.price) + (side ? Number(side.price) : 0);
            let discount = 0;
            if (line.discountType === "PERCENT") {
                discount = (unitPrice * Number(line.discountValue)) / 100;
            } else if (line.discountType === "FIXED") {
                discount = Number(line.discountValue);
            }
            discount = Math.min(discount, unitPrice);

            basePrice += unitPrice * line.quantity;
            finalPrice += (unitPrice - discount) * line.quantity;
            cost += (size.unitCost + (side ? side.unitCost : 0)) * line.quantity;

            sandwichUses.push({ size, quantity: line.quantity * entry.quantity });
            if (side) {
                sideUses.push({ side, quantity: line.quantity * entry.quantity });
            }
        }

        for (const gift of offer.gifts) {
            const size = gift.productSizeId ? sizeMap.get(gift.productSizeId) : null;
            const side = gift.sideItemId ? sideMap.get(gift.sideItemId) : null;

            if (
                (gift.productSizeId && (!size || !size.product.isActive)) ||
                (gift.sideItemId && (!side || !side.isActive))
            ) {
                throw new AppError(`Offer "${offer.title}" is not available right now`, 409);
            }

            if (size) {
                giftCost += size.unitCost * gift.quantity;
                sandwichUses.push({ size, quantity: gift.quantity * entry.quantity });
            }
            if (side) {
                giftCost += side.unitCost * gift.quantity;
                sideUses.push({ side, quantity: gift.quantity * entry.quantity });
            }
        }

        orderOffersData.push({
            offerId: offer.id,
            offerItemId: offer.type === "TIMED" ? included[0].id : null,
            title: offer.title,
            quantity: entry.quantity,
            unitPrice: round(finalPrice),
            unitCost: round(cost),
            unitDiscount: round(basePrice - finalPrice),
            unitGiftCost: round(giftCost),
        });

        subtotal += basePrice * entry.quantity;
        offersDiscount += (basePrice - finalPrice) * entry.quantity;
    }

    for (const use of sandwichUses) {
        for (const recipeItem of use.size.recipeItems) {
            ingredientNeeds[recipeItem.ingredientId] = {
                name: recipeItem.ingredient.name,
                quantity: (ingredientNeeds[recipeItem.ingredientId]?.quantity ?? 0) + recipeItem.quantity * use.quantity,
            };
        }
    }

    for (const use of sideUses) {
        const targets =
            use.side.comboComponents.length > 0
                ? use.side.comboComponents.map((c) => ({
                    id: c.componentId,
                    name: c.component.name,
                    quantity: c.quantity * use.quantity,
                }))
                : [{ id: use.side.id, name: use.side.name, quantity: use.quantity }];

        for (const target of targets) {
            sideNeeds[target.id] = {
                name: target.name,
                quantity: (sideNeeds[target.id]?.quantity ?? 0) + target.quantity,
            };
        }
    }

    let coupon = null;
    let couponDiscount = 0;

    if (couponCode) {
        if (offers.length > 1) {
            throw new AppError("Coupons cannot be used with more than one offer", 400);
        }
        if (offers.length === 1 && !offerMap.get(offers[0].offerId).allowCoupon) {
            throw new AppError("This offer does not accept coupons", 400);
        }

        const result = await validateCouponService({
            code: couponCode,
            subtotal: round(subtotal - offersDiscount),
            phone,
        });
        coupon = result.coupon;
        couponDiscount = result.discount;
    }

    const deliveryFee = Number(zone.fee);
    const total = Math.max(round(subtotal - offersDiscount - couponDiscount + deliveryFee), 0);
    const code = `STK-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const order = await prisma.$transaction(
        async (tx) => {
            for (const [id, need] of Object.entries(ingredientNeeds)) {
                const result = await tx.ingredient.updateMany({
                    where: { id, stock: { gte: need.quantity } },
                    data: { stock: { decrement: need.quantity } },
                });
                if (result.count === 0) {
                    throw new AppError(`${need.name} is out of stock`, 409);
                }
            }

            for (const [id, need] of Object.entries(sideNeeds)) {
                const result = await tx.sideItem.updateMany({
                    where: { id, stock: { gte: need.quantity } },
                    data: { stock: { decrement: need.quantity } },
                });
                if (result.count === 0) {
                    throw new AppError(`${need.name} is out of stock`, 409);
                }
            }

            for (const [offerId, totalQuantity] of Object.entries(offerTotals)) {
                const updated = await tx.offer.update({
                    where: { id: offerId },
                    data: { usedCount: { increment: totalQuantity } },
                });
                if (updated.maxUses !== null && updated.usedCount > updated.maxUses) {
                    throw new AppError(`Offer "${updated.title}" usage limit reached`, 409);
                }
            }

            if (coupon) {
                const updated = await tx.coupon.update({
                    where: { id: coupon.id },
                    data: { usedCount: { increment: 1 } },
                });
                if (updated.maxUses !== null && updated.usedCount > updated.maxUses) {
                    throw new AppError("Coupon usage limit reached", 400);
                }
            }

            const created = await tx.order.create({
                data: {
                    code,
                    customerName,
                    phone,
                    address,
                    notes,
                    zoneId,
                    paymentMethod,
                    subtotal: round(subtotal),
                    discount: round(offersDiscount),
                    couponDiscount,
                    deliveryFee,
                    total,
                    couponId: coupon ? coupon.id : null,
                    orderItems: { create: orderItemsData },
                    orderSideItems: { create: orderSideItemsData },
                    orderOffers: { create: orderOffersData },
                    orderStatusLogs: { create: { status: "PENDING" } },
                },
                include: orderInclude,
            });

            await tx.stockLog.createMany({
                data: [
                    ...Object.entries(ingredientNeeds).map(([ingredientId, need]) => ({
                        ingredientId,
                        change: -need.quantity,
                        reason: "ORDER",
                        orderId: created.id,
                    })),
                    ...Object.entries(sideNeeds).map(([sideItemId, need]) => ({
                        sideItemId,
                        change: -need.quantity,
                        reason: "ORDER",
                        orderId: created.id,
                    })),
                ],
            });

            return created;
        },
        { timeout: 15000 }
    );

    return order;
};

export const trackOrderService = async ({ code, phone }) => {
    const order = await prisma.order.findFirst({
        where: { code, phone },
        include: {
            ...orderInclude,
            orderStatusLogs: {
                select: { status: true, createdAt: true },
                orderBy: { createdAt: "asc" },
            },
        },
    });

    if (!order) {
        throw new AppError("Order not found", 404);
    }

    return order;
};