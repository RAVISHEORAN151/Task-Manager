
import express from "express";

import {
    createTask,
    getTasks,
    updateTask,
    moveTaskToTrash,
    getTrash,
    restoreTask,
    permanentlyDeleteTask,
    deleteAllTasks,
    restoreAllTasks,
    emptyTrash
} from "../controllers/task.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

// ALL TASK ROUTES REQUIRE LOGIN
router.use(authMiddleware);

// NORMAL TASK ROUTES
router.post("/", createTask);
router.get("/", getTasks);
router.patch("/:id", updateTask);
router.delete("/:id", moveTaskToTrash);

// TRASH ROUTES
router.get("/trash", getTrash);
router.patch("/:id/restore", restoreTask);
router.delete("/:id/permanent", permanentlyDeleteTask);

router.patch("/trash/restore-all", restoreAllTasks);
router.delete("/trash/empty", emptyTrash);

// DELETE ALL NORMAL TASKS (MOVE TO TRASH)
router.delete("/", deleteAllTasks);

export default router;
