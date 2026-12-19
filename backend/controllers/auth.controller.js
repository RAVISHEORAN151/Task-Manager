
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import Task from "../models/Task.js";


// GENERATE JWT TOKEN
function generateToken(userId) {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}


// REMOVE PASSWORD FROM USER RESPONSE
function getSafeUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
        createdAt: user.createdAt
    };
}


// REGISTER
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password."
            });
        }

        if (typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid input."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = generateToken(user._id.toString());

        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            token,
            user: getSafeUser(user)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
};


// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user._id.toString());

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: getSafeUser(user)
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
};


// LOGOUT
export const logout = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });
};


// GET LOGGED-IN USER
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            user: getSafeUser(user)
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to get user details."
        });
    }
};


// UPDATE PROFILE
export const updateProfile = async (req, res) => {
    try {

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (req.body.name !== undefined) {
            user.name = req.body.name.trim();
        }

        if (req.body.email !== undefined) {
            user.email = req.body.email.trim().toLowerCase();
        }

        if (req.body.role !== undefined) {
            user.role = req.body.role.trim();
        }

        if (req.body.bio !== undefined) {
            user.bio = req.body.bio.trim();
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio,
                avatar: user.avatar
            }
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.code === 11000
                ? "Email already exists."
                : error.message
        });

    }
};


// UPDATE PASSWORD
export const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide current and new passwords."
            });
        }

        if (typeof newPassword !== "string" || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password updated successfully."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Password update failed."
        });
    }
};


// DELETE ACCOUNT
export const deleteAccount = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        await Task.deleteMany({
            user: user._id
        });

        await User.findByIdAndDelete(user._id);

        return res.status(200).json({
            success: true,
            message: "Account deleted successfully."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Account deletion failed."
        });
    }
};
