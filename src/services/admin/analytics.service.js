import prisma from "../../config/prisma.js";

const orderSelect = {
    createdAt: true,
    status: true,
    subtotal: true,
    discount: true,
    couponDiscount: true,
    deliveryFee: true,
    total: true,
    couponId: true,
    orderItems: {
        select: {
            quantity: true,
            unitCost: true,
            productSizeId: true,
            orderItemIngredients: { select: { quantity: true, ingredient: { select: { name: true } } } },
        },
    },
    orderSideItems: { select: { quantity: true, unitCost: true } },
    orderOffers: { select: { offerId: true, title: true, quantity: true, unitCost: true, unitGiftCost: true, unitDiscount: true } },
};

export const getTodayAnalyticsService = async () => {
    const now = new Date();
    const round = (n) => Math.round(n * 100) / 100;

    const cairo = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Africa/Cairo",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        })
            .formatToParts(now)
            .map((p) => [p.type, p.value])
    );
    const dayStart = new Date(
        now.getTime() - ((Number(cairo.hour) * 60 + Number(cairo.minute)) * 60 + Number(cairo.second)) * 1000 - now.getMilliseconds()
    );
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    const hourFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", hour: "2-digit", hourCycle: "h23" });

    const [orders, reservations] = await Promise.all([
        prisma.order.findMany({ where: { createdAt: { gte: dayStart } }, select: orderSelect }),
        prisma.reservation.groupBy({
            by: ["status"],
            where: { startsAt: { gte: dayStart, lt: dayEnd } },
            _count: { _all: true },
        }),
    ]);

    let count = 0;
    let revenue = 0;
    let deliveryFees = 0;
    let profit = 0;
    const byStatus = {};
    const hours = {};

    for (const order of orders) {
        byStatus[order.status] = (byStatus[order.status] ?? 0) + 1;

        if (order.status === "CANCELLED") {
            continue;
        }

        const cost =
            order.orderItems.reduce((sum, i) => sum + Number(i.unitCost) * i.quantity, 0) +
            order.orderSideItems.reduce((sum, s) => sum + Number(s.unitCost) * s.quantity, 0) +
            order.orderOffers.reduce((sum, o) => sum + (Number(o.unitCost) + Number(o.unitGiftCost)) * o.quantity, 0);

        count += 1;
        revenue += Number(order.total);
        deliveryFees += Number(order.deliveryFee);
        profit += Number(order.subtotal) - Number(order.discount) - Number(order.couponDiscount) - cost;

        const hour = Number(hourFormatter.format(order.createdAt));
        hours[hour] = (hours[hour] ?? 0) + 1;
    }

    const peakHours = Object.entries(hours)
        .map(([hour, total]) => ({ hour: Number(hour), orders: total }))
        .sort((a, b) => b.orders - a.orders || a.hour - b.hour)
        .slice(0, 3);

    const reservationsByStatus = {};
    for (const row of reservations) {
        reservationsByStatus[row.status] = row._count._all;
    }

    return {
        orders: count,
        cancelled: byStatus.CANCELLED ?? 0,
        revenue: round(revenue),
        deliveryFees: round(deliveryFees),
        profit: round(profit),
        averageOrderValue: count > 0 ? round(revenue / count) : 0,
        byStatus,
        peakHours,
        reservations: {
            total: reservations.reduce((sum, r) => sum + r._count._all, 0),
            byStatus: reservationsByStatus,
        },
    };
};

export const getWeeklyAnalyticsService = async () => {
    const now = new Date();
    const round = (n) => Math.round(n * 100) / 100;

    const cairo = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Africa/Cairo",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        })
            .formatToParts(now)
            .map((p) => [p.type, p.value])
    );
    const todayStart = new Date(
        now.getTime() - ((Number(cairo.hour) * 60 + Number(cairo.minute)) * 60 + Number(cairo.second)) * 1000 - now.getMilliseconds()
    );
    const labelFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" });

    const days = [];
    for (let back = 13; back >= 0; back--) {
        days.push(labelFormatter.format(new Date(todayStart.getTime() - back * 86400000 + 12 * 3600000)));
    }

    const orders = await prisma.order.findMany({
        where: { createdAt: { gte: new Date(todayStart.getTime() - 13 * 86400000 - 3 * 3600000) } },
        select: orderSelect,
    });

    const current = { orders: 0, cancelled: 0, revenue: 0, profit: 0 };
    const previous = { orders: 0, cancelled: 0, revenue: 0, profit: 0 };
    const perDay = Object.fromEntries(days.slice(7).map((date) => [date, { date, orders: 0, revenue: 0, profit: 0 }]));
    const customIngredients = {};
    const offers = {};
    const coupons = { orders: 0, discountGiven: 0 };

    for (const order of orders) {
        const index = days.indexOf(labelFormatter.format(order.createdAt));
        if (index === -1) {
            continue;
        }

        const period = index >= 7 ? current : previous;

        if (order.status === "CANCELLED") {
            period.cancelled += 1;
            continue;
        }

        const cost =
            order.orderItems.reduce((sum, i) => sum + Number(i.unitCost) * i.quantity, 0) +
            order.orderSideItems.reduce((sum, s) => sum + Number(s.unitCost) * s.quantity, 0) +
            order.orderOffers.reduce((sum, o) => sum + (Number(o.unitCost) + Number(o.unitGiftCost)) * o.quantity, 0);
        const profit = Number(order.subtotal) - Number(order.discount) - Number(order.couponDiscount) - cost;

        period.orders += 1;
        period.revenue += Number(order.total);
        period.profit += profit;

        if (index < 7) {
            continue;
        }

        const day = perDay[days[index]];
        day.orders += 1;
        day.revenue += Number(order.total);
        day.profit += profit;

        for (const item of order.orderItems) {
            if (item.productSizeId !== null) {
                continue;
            }
            for (const line of item.orderItemIngredients) {
                customIngredients[line.ingredient.name] =
                    (customIngredients[line.ingredient.name] ?? 0) + line.quantity * item.quantity;
            }
        }

        for (const offer of order.orderOffers) {
            offers[offer.offerId] = offers[offer.offerId] ?? { title: offer.title, timesOrdered: 0, discountGiven: 0 };
            offers[offer.offerId].timesOrdered += offer.quantity;
            offers[offer.offerId].discountGiven += Number(offer.unitDiscount) * offer.quantity;
        }

        if (order.couponId) {
            coupons.orders += 1;
            coupons.discountGiven += Number(order.couponDiscount);
        }
    }

    const dayList = Object.values(perDay).map((d) => ({
        date: d.date,
        orders: d.orders,
        revenue: round(d.revenue),
        profit: round(d.profit),
    }));
    const bestDay = dayList.reduce((best, d) => (d.revenue > (best?.revenue ?? 0) ? d : best), null);

    const change = (now2, before) => (before === 0 ? null : round(((now2 - before) / before) * 100));

    return {
        current: {
            orders: current.orders,
            cancelled: current.cancelled,
            revenue: round(current.revenue),
            profit: round(current.profit),
            averageOrderValue: current.orders > 0 ? round(current.revenue / current.orders) : 0,
        },
        previous: {
            orders: previous.orders,
            cancelled: previous.cancelled,
            revenue: round(previous.revenue),
            profit: round(previous.profit),
            averageOrderValue: previous.orders > 0 ? round(previous.revenue / previous.orders) : 0,
        },
        changePercent: {
            orders: change(current.orders, previous.orders),
            revenue: change(current.revenue, previous.revenue),
            profit: change(current.profit, previous.profit),
        },
        days: dayList,
        bestDay,
        topCustomIngredients: Object.entries(customIngredients)
            .map(([name, quantity]) => ({ name, quantity }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 10),
        offers: Object.entries(offers)
            .map(([offerId, o]) => ({ offerId, title: o.title, timesOrdered: o.timesOrdered, discountGiven: round(o.discountGiven) }))
            .sort((a, b) => b.timesOrdered - a.timesOrdered)
            .slice(0, 10),
        coupons: { orders: coupons.orders, discountGiven: round(coupons.discountGiven) },
    };
};

export const getProductsAnalyticsService = async ({ from, to }) => {
    const now = new Date();
    const round = (n) => Math.round(n * 100) / 100;

    const cairo = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone: "Africa/Cairo",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        })
            .formatToParts(now)
            .map((p) => [p.type, p.value])
    );
    const todayStart = new Date(
        now.getTime() - ((Number(cairo.hour) * 60 + Number(cairo.minute)) * 60 + Number(cairo.second)) * 1000 - now.getMilliseconds()
    );

    const dayStartOf = (date) => {
        const [year, month, day] = date.split("-").map(Number);
        const guess = Date.UTC(year, month - 1, day);
        const parts = Object.fromEntries(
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
        const offset = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second) - guess;
        return new Date(guess - offset);
    };

    const start = from ? dayStartOf(from) : new Date(todayStart.getTime() - 29 * 86400000);
    const end = to ? new Date(dayStartOf(to).getTime() + 86400000) : now;

    const [products, items, ratings] = await Promise.all([
        prisma.product.findMany({ select: { id: true, title: true, isActive: true } }),
        prisma.orderItem.findMany({
            where: { order: { status: { not: "CANCELLED" }, createdAt: { gte: start, lt: end } } },
            select: {
                quantity: true,
                unitPrice: true,
                unitCost: true,
                productSize: { select: { productId: true, size: true } },
            },
        }),
        prisma.reviewItem.groupBy({
            by: ["productId"],
            where: { review: { isVisible: true } },
            _avg: { rating: true },
            _count: { _all: true },
        }),
    ]);

    const stats = Object.fromEntries(
        products.map((p) => [p.id, { id: p.id, title: p.title, isActive: p.isActive, sold: 0, revenue: 0, cost: 0, sizes: { SINGLE: 0, DOUBLE: 0, TRIPLE: 0 } }])
    );
    const custom = { sold: 0, revenue: 0, cost: 0 };

    for (const item of items) {
        const revenue = Number(item.unitPrice) * item.quantity;
        const cost = Number(item.unitCost) * item.quantity;

        if (!item.productSize) {
            custom.sold += item.quantity;
            custom.revenue += revenue;
            custom.cost += cost;
            continue;
        }

        const stat = stats[item.productSize.productId];
        stat.sold += item.quantity;
        stat.revenue += revenue;
        stat.cost += cost;
        stat.sizes[item.productSize.size] += item.quantity;
    }

    const ratingMap = Object.fromEntries(ratings.map((r) => [r.productId, r]));

    return {
        from: start,
        to: end,
        products: Object.values(stats)
            .map((s) => ({
                id: s.id,
                title: s.title,
                isActive: s.isActive,
                sold: s.sold,
                sizes: s.sizes,
                revenue: round(s.revenue),
                cost: round(s.cost),
                profit: round(s.revenue - s.cost),
                margin: s.revenue > 0 ? round(((s.revenue - s.cost) / s.revenue) * 100) : null,
                rating: ratingMap[s.id] ? round(ratingMap[s.id]._avg.rating) : null,
                reviews: ratingMap[s.id] ? ratingMap[s.id]._count._all : 0,
            }))
            .sort((a, b) => b.sold - a.sold || a.title.localeCompare(b.title)),
        custom: {
            sold: custom.sold,
            revenue: round(custom.revenue),
            cost: round(custom.cost),
            profit: round(custom.revenue - custom.cost),
            margin: custom.revenue > 0 ? round(((custom.revenue - custom.cost) / custom.revenue) * 100) : null,
        },
    };
};

export const getStockAnalyticsService = async () => {
    const windowDays = 14;
    const since = new Date(Date.now() - windowDays * 86400000);
    const round = (n) => Math.round(n * 100) / 100;

    const [ingredients, sideItems, ingredientUsage, sideItemUsage] = await Promise.all([
        prisma.ingredient.findMany({
            where: { isActive: true },
            select: { id: true, name: true, type: true, stock: true, lowStockAlert: true },
        }),
        prisma.sideItem.findMany({
            where: { isActive: true, comboComponents: { none: {} } },
            select: { id: true, name: true, type: true, size: true, stock: true, lowStockAlert: true },
        }),
        prisma.stockLog.groupBy({
            by: ["ingredientId"],
            where: { ingredientId: { not: null }, reason: { in: ["ORDER", "ORDER_CANCELLED"] }, createdAt: { gte: since } },
            _sum: { change: true },
        }),
        prisma.stockLog.groupBy({
            by: ["sideItemId"],
            where: { sideItemId: { not: null }, reason: { in: ["ORDER", "ORDER_CANCELLED"] }, createdAt: { gte: since } },
            _sum: { change: true },
        }),
    ]);

    const ingredientUsed = Object.fromEntries(ingredientUsage.map((u) => [u.ingredientId, -(u._sum.change ?? 0)]));
    const sideItemUsed = Object.fromEntries(sideItemUsage.map((u) => [u.sideItemId, -(u._sum.change ?? 0)]));

    const result = {
        windowDays,
        ingredients: ingredients
            .map((i) => {
                const used = Math.max(ingredientUsed[i.id] ?? 0, 0);
                const dailyUsage = used / windowDays;
                return {
                    ...i,
                    isLow: i.stock <= i.lowStockAlert,
                    usedInWindow: used,
                    dailyUsage: round(dailyUsage),
                    daysLeft: dailyUsage > 0 ? Math.floor(i.stock / dailyUsage) : null,
                };
            })
            .sort((a, b) => Number(b.isLow) - Number(a.isLow) || (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999)),
        sideItems: sideItems
            .map((s) => {
                const used = Math.max(sideItemUsed[s.id] ?? 0, 0);
                const dailyUsage = used / windowDays;
                return {
                    ...s,
                    isLow: s.stock <= s.lowStockAlert,
                    usedInWindow: used,
                    dailyUsage: round(dailyUsage),
                    daysLeft: dailyUsage > 0 ? Math.floor(s.stock / dailyUsage) : null,
                };
            })
            .sort((a, b) => Number(b.isLow) - Number(a.isLow) || (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999)),
    };

    return result;
};