import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import taskRoutes from "./routes/task.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("TaskFlow Backend is running successfully!");
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

export default app;