
document.addEventListener("DOMContentLoaded", () => {

    const $ = (id) => document.getElementById(id);

    const TASK_API = `${CONFIG.API_BASE_URL}/tasks`;

    async function taskRequest(endpoint, options = {}) {

        const token = getToken();

        if (!token) {
            window.location.href = "login.html";
            throw new Error("Please log in first.");
        }

        const headers = {
            "Content-Type": "application/json",
            ...options.headers,
            Authorization: `Bearer ${token}`
        };

        const response = await fetch(`${TASK_API}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json().catch(() => ({
            success: false,
            message: "Invalid server response."
        }));

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    }

    function getTaskArray(data) {
        return data.tasks || data.data?.tasks || [];
    }

    function getTaskId(task) {
        return task._id || task.id;
    }

    function isCompleted(task) {
        return task.completed === true ||
               task.done === true ||
               task.status === "completed";
    }

    async function getTasks() {
        const data = await taskRequest("");
        return getTaskArray(data);
    }

    async function getTrash() {
        const data = await taskRequest("/trash");
        return getTaskArray(data);
    }

    async function updateTask(task, completed) {

        return taskRequest(`/${getTaskId(task)}`, {
            method: "PATCH",
            body: JSON.stringify({ completed })
        });
    }

    async function runAction(button, action) {

        if (button) button.disabled = true;

        try {
            await action();
        } catch (error) {
            alert(error.message);
        } finally {
            if (button) button.disabled = false;
        }
    }

    // Mark all tasks complete

    $("mark-all-complete")?.addEventListener("click", async () => {

        const button = $("mark-all-complete");

        await runAction(button, async () => {

            const tasks = await getTasks();

            if (!tasks.length) {
                alert("No tasks found.");
                return;
            }

            for (const task of tasks) {
                if (!isCompleted(task)) {
                    await updateTask(task, true);
                }
            }

            alert("All tasks marked as complete!");

        });

    });

    // Mark all tasks incomplete

    $("mark-all-incomplete")?.addEventListener("click", async () => {

        const button = $("mark-all-incomplete");

        await runAction(button, async () => {

            const tasks = await getTasks();

            if (!tasks.length) {
                alert("No tasks found.");
                return;
            }

            for (const task of tasks) {
                if (isCompleted(task)) {
                    await updateTask(task, false);
                }
            }

            alert("All tasks marked as incomplete!");

        });

    });

    // Clear completed tasks

    $("clear-completed")?.addEventListener("click", async () => {

        const button = $("clear-completed");

        await runAction(button, async () => {

            const tasks = await getTasks();
            const completedTasks = tasks.filter(isCompleted);

            if (!completedTasks.length) {
                alert("No completed tasks found.");
                return;
            }

            if (!confirm("Move all completed tasks to trash?")) return;

            for (const task of completedTasks) {
                await taskRequest(`/${getTaskId(task)}`, {
                    method: "DELETE"
                });
            }

            alert("Completed tasks moved to trash!");

        });

    });

    // Delete all tasks

    $("delete-all-tasks")?.addEventListener("click", async () => {

        const button = $("delete-all-tasks");

        await runAction(button, async () => {

            const tasks = await getTasks();

            if (!tasks.length) {
                alert("No tasks found.");
                return;
            }

            if (!confirm("Move all tasks to trash?")) return;

            await taskRequest("", {
                method: "DELETE"
            });

            alert("All tasks moved to trash!");

        });

    });

    // Restore all tasks

    $("restore-all-trash")?.addEventListener("click", async () => {

        const button = $("restore-all-trash");

        await runAction(button, async () => {

            const trash = await getTrash();

            if (!trash.length) {
                alert("Trash is empty.");
                return;
            }

            if (!confirm("Restore all deleted tasks?")) return;

            await taskRequest("/trash/restore-all", {
                method: "PATCH"
            });

            alert("All tasks restored successfully!");

        });

    });

    // Empty trash

    $("empty-trash")?.addEventListener("click", async () => {

        const button = $("empty-trash");

        await runAction(button, async () => {

            const trash = await getTrash();

            if (!trash.length) {
                alert("Trash is already empty.");
                return;
            }

            if (!confirm("Delete all trashed tasks permanently?")) return;

            await taskRequest("/trash/empty", {
                method: "DELETE"
            });

            alert("Trash emptied successfully!");

        });

    });

    // Export tasks

    $("export-tasks")?.addEventListener("click", async () => {

        const button = $("export-tasks");

        await runAction(button, async () => {

            const tasks = await getTasks();
            const trash = await getTrash();

            const backup = {
                tasks,
                trash
            };

            const blob = new Blob(
                [JSON.stringify(backup, null, 2)],
                { type: "application/json" }
            );

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "taskflow-backup.json";

            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

        });

    });

    // Import tasks

    $("import-tasks")?.addEventListener("click", () => {
        $("import-file")?.click();
    });

    $("import-file")?.addEventListener("change", async (event) => {

        const file = event.target.files[0];

        if (!file) return;

        try {

            const content = await file.text();
            const data = JSON.parse(content);

            let importedTasks;

            if (Array.isArray(data)) {
                importedTasks = data;
            } else if (data && Array.isArray(data.tasks)) {
                importedTasks = data.tasks;
            } else {
                throw new Error("Invalid backup file format.");
            }

            if (!confirm("Import these tasks? Existing tasks will remain unchanged.")) {
                return;
            }

            for (const task of importedTasks) {

                if (!task.title || !task.title.trim()) continue;

                const result = await taskRequest("", {
                    method: "POST",
                    body: JSON.stringify({
                        title: task.title,
                        description: task.description || "",
                        category: task.category || "Personal",
                        priority: task.priority || "Medium",
                        dueDate: task.dueDate || null
                    })
                });

                const createdTask = result.task || result.data?.task;

                if (task.completed === true && createdTask) {
                    await updateTask(createdTask, true);
                }
            }

            alert("Tasks imported successfully!");

        } catch (error) {

            alert(error.message);

        } finally {

            event.target.value = "";

        }

    });

    // Update password

    $("password-form")?.addEventListener("submit", async (event) => {

        event.preventDefault();

        const form = $("password-form");
        const submitButton = form.querySelector('[type="submit"]');

        const currentPassword = $("current").value;
        const newPassword = $("new-pass").value;
        const confirmPassword = $("new-confirm").value;

        if (newPassword !== confirmPassword) {
            alert("New passwords do not match.");
            return;
        }

        if (newPassword.length < 8) {
            alert("New password must contain at least 8 characters.");
            return;
        }

        try {

            if (submitButton) submitButton.disabled = true;

            const data = await authRequest("/password", {
                method: "PATCH",
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            });

            alert(data.message || "Password updated successfully!");

            form.reset();

        } catch (error) {

            alert(error.message);

        } finally {

            if (submitButton) submitButton.disabled = false;

        }

    });

    // Delete account

    $("delete-account")?.addEventListener("click", async () => {

        if (!confirm("Are you sure you want to permanently delete your account?")) {
            return;
        }

        if (!confirm("This action cannot be undone. Continue?")) {
            return;
        }

        const button = $("delete-account");

        await runAction(button, async () => {

            const data = await authRequest("/account", {
                method: "DELETE"
            });

            clearSession();

            alert(data.message || "Account deleted successfully!");

            window.location.href = "register.html";

        });

    });

});
