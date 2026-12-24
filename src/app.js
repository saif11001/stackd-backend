import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import routes from "./routes/client/index.js";
import adminRoutes from "./routes/admin/index.js";

import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import { globalLimiter } from "./middlewares/rateLimit.middleware.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use("/api/v1", globalLimiter);
app.use("/api/v1/", routes);
app.use("/api/v1/admin/", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;