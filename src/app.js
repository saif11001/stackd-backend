import express from "express";
import cors from "cors";
import helmet from "helmet";

import routes from "./routes/index.js"

const app = express();

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
);
app.use(express.json({ limit: "10mb" }));

app.use("/api/v1", routes)

export default app;