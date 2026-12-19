
import Task from "../models/Task.js";

// CREATE TASK
export const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            priority,
            dueDate,
            completed
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required."
            });
        }

        const task = await Task.create({
            user: req.user.id,
            title: title.trim(),
            description,
            category,
            priority,
            dueDate
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully.",
            task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL TASKS
export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user.id,
            isDeleted: false
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE TASK
export const updateTask = async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "category",
            "priority",
            "dueDate",
            "completed"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.title !== undefined) {
            if (typeof updates.title !== "string" || !updates.title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Task title cannot be empty."
                });
            }

            updates.title = updates.title.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            });
        }

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id,
                isDeleted: false
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully.",
            task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// MOVE TASK TO TRASH
export const moveTaskToTrash = async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id,
                isDeleted: false
            },
            {
                $set: {
                    isDeleted: true,
                    deletedAt: new Date()
                }
            },
            { new: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task moved to trash.",
            task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET TRASHED TASKS
export const getTrash = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user.id,
            isDeleted: true
        }).sort({ deletedAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// RESTORE ONE TASK
export const restoreTask = async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id,
                isDeleted: true
            },
            {
                $set: {
                    isDeleted: false,
                    deletedAt: null
                }
            },
            { new: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found in trash."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task restored successfully.",
            task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE TASK PERMANENTLY
export const permanentlyDeleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: true
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found in trash."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task permanently deleted."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE ALL TASKS (MOVE ALL TO TRASH)
export const deleteAllTasks = async (req, res) => {
    try {
        const result = await Task.updateMany(
            {
                user: req.user.id,
                isDeleted: false
            },
            {
                $set: {
                    isDeleted: true,
                    deletedAt: new Date()
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "All tasks moved to trash.",
            count: result.modifiedCount
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// RESTORE ALL TASKS
export const restoreAllTasks = async (req, res) => {
    try {
        const result = await Task.updateMany(
            {
                user: req.user.id,
                isDeleted: true
            },
            {
                $set: {
                    isDeleted: false,
                    deletedAt: null
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "All tasks restored successfully.",
            count: result.modifiedCount
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// EMPTY TRASH PERMANENTLY
export const emptyTrash = async (req, res) => {
    try {
        const result = await Task.deleteMany({
            user: req.user.id,
            isDeleted: true
        });

        return res.status(200).json({
            success: true,
            message: "Trash emptied successfully.",
            count: result.deletedCount
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
