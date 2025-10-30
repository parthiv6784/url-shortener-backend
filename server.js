import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./configuration/db.js";
import { errorHandler } from "./middalware/errorHandler.js";
import linkRoutes from "./routes/linkRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import redirectRout from "./routes/redirectRoute.js";
import grRoutes from "./routes/grRoutes.js";


dotenv.config();
 await connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/links", linkRoutes);
app.use("/api/qr",grRoutes);
app.use("/api",redirectRout);

app.get("/", (req, res) => res.send("URL Shortener API Running"));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
