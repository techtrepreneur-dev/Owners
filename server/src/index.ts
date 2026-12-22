import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";

import {
  CLIENT_URL,
  isProduction,
  JWT_SECRET,
  PORT,
  R2_PUBLIC_URL,
} from "./constants.js";
import { authMiddleware } from "./middleware/authMiddleware.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { mediaLinks } from "./middleware/mediaLinks.js";
// log
/* ROUTE IMPORT */
import authRoutes from "./routes/authRoutes.js";
import tenantRoutes from "./routes/tenantRoutes.js";
import managerRoutes from "./routes/managerRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

if (!R2_PUBLIC_URL)
  console.log(
    "R2_PUBLIC_URL is missing in .env: property photos and videos won't show",
  );

if (!JWT_SECRET) {
  console.log("JWT_SECRET is missing in .env");
  process.exit(1);
}

// Configurations
const app = express();
// behind a proxy in production (needed for the right IP in rate limits)
if (isProduction) app.set("trust proxy", 1);

app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
// credentials: the browser may send the session cookie to this API from the frontend
app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(cookieParser());
app.use(
  express.json({
    limit: "1mb",
    // keep the exact body for Paystack's webhook signature check
    verify: (req, _res, buf) => {
      (req as express.Request).rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: false }));
// every photo/video in a response gets its full R2 link
app.use(mediaLinks);

app.get("/", (req, res) => {
  res.send("this is home");
});

app.use("/auth", authRoutes);

app.use("/applications", authMiddleware, applicationRoutes);
app.use("/payments", paymentRoutes);
app.use("/properties", propertyRoutes);
app.use("/tenants", authMiddleware, tenantRoutes);
app.use("/managers", authMiddleware, managerRoutes);
app.use("/media", authMiddleware, mediaRoutes);
app.use("/messages", authMiddleware, messageRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});
app.use(errorHandler);

/* SERVER */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
