
import express from "express";

import {
    register,
    login,
    logout,
    getMe,
    updateProfile,
    updatePassword,
    deleteAccount
} from "../controllers/auth.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();


// PUBLIC ROUTES
router.post("/register", register);
router.post("/login", login);


// PROTECTED ROUTES
router.use(authMiddleware);

router.post("/logout", logout);
router.get("/me", getMe);
router.patch("/profile", updateProfile);
router.patch("/password", updatePassword);
router.delete("/account", deleteAccount);


export default router;
