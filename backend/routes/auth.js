/* global process */

import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../config/db.js";

const router = express.Router();

// SIGNUP API
router.post("/signup", async (req, res) => {
    let userId = null;
    const createdTables = [];

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        const [existingUsers] = await db.execute(
            "SELECT user_id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        // Create user in central users table
        const [result] = await db.execute(
            `INSERT INTO users
            (full_name, email, password_hash)
            VALUES (?, ?, ?)`,
            [cleanName, cleanEmail, passwordHash]
        );

        userId = result.insertId;

        // Generate separate table names for this user
        const tables = [
            `user_${userId}_transactions`,
            `user_${userId}_budgets`,
            `user_${userId}_category_budgets`,
            `user_${userId}_savings_goals`
        ];

        // Copy the structure of the existing finance tables
        const sourceTables = [
            "transactions",
            "budgets",
            "category_budgets",
            "savings_goals"
        ];

        for (let i = 0; i < tables.length; i++) {
            const newTable = tables[i];
            const sourceTable = sourceTables[i];

            // Table names are generated only from the database user ID
            await db.query(
                `CREATE TABLE \`${newTable}\` LIKE \`${sourceTable}\``
            );

            createdTables.push(newTable);
        }

        const user = {
            id: userId,
            name: cleanName,
            email: cleanEmail
        };

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(201).json({
            message: "Account created successfully!",
            token,
            user
        });

    } catch (error) {
        console.error("Signup error:", error);

        // Clean up partially created tables and user if signup fails
        for (const table of createdTables) {
            try {
                await db.query(`DROP TABLE IF EXISTS \`${table}\``);
            } catch (cleanupError) {
                console.error("Table cleanup error:", cleanupError);
            }
        }

        if (userId !== null) {
            try {
                await db.execute(
                    "DELETE FROM users WHERE user_id = ?",
                    [userId]
                );
            } catch (cleanupError) {
                console.error("User cleanup error:", cleanupError);
            }
        }

        return res.status(500).json({
            message: "Server error during signup."
        });
    }
});

// LOGIN API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [users] = await db.execute(
            `SELECT user_id, full_name, email, password_hash
             FROM users WHERE email = ?`,
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const foundUser = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            foundUser.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = {
            id: foundUser.user_id,
            name: foundUser.full_name,
            email: foundUser.email
        };

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful!",
            token,
            user
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Server error during login."
        });
    }
});

export default router;
