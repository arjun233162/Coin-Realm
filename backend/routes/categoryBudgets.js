
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// 1. GET all category budgets for logged-in user
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT * FROM category_budgets
             WHERE user_id = ?
             ORDER BY month_start DESC`,
            [req.userId]
        );

        res.json(rows);
    } catch (error) {
        console.error("Get category budgets error:", error);
        res.status(500).json({
            message: "Failed to fetch category budgets"
        });
    }
});

// 2. ADD a category budget
router.post("/", async (req, res) => {
    try {
        const { category, spending_limit, month_start } = req.body;

        if (
            !category?.trim() ||
            !Number.isFinite(Number(spending_limit)) ||
            Number(spending_limit) <= 0 ||
            !month_start
        ) {
            return res.status(400).json({
                message: "Valid category, spending limit and month start are required"
            });
        }

        // Prevent duplicate category budgets for the same user and month
        const [existing] = await db.query(
            `SELECT category_budget_id
             FROM category_budgets
             WHERE user_id = ? AND category = ? AND month_start = ?`,
            [req.userId, category.trim(), month_start]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "This category budget already exists for this month"
            });
        }

        const [result] = await db.query(
            `INSERT INTO category_budgets
             (user_id, category, spending_limit, month_start)
             VALUES (?, ?, ?, ?)`,
            [
                req.userId,
                category.trim(),
                Number(spending_limit),
                month_start
            ]
        );

        res.status(201).json({
            message: "Category budget created successfully",
            category_budget_id: result.insertId
        });

    } catch (error) {
        console.error("Add category budget error:", error);
        res.status(500).json({
            message: "Failed to create category budget"
        });
    }
});

// 3. UPDATE a category budget
router.put("/:id", async (req, res) => {
    try {
        const { category, spending_limit, month_start } = req.body;
        const { id } = req.params;

        if (
            !category?.trim() ||
            !Number.isFinite(Number(spending_limit)) ||
            Number(spending_limit) <= 0 ||
            !month_start
        ) {
            return res.status(400).json({
                message: "Valid category, spending limit and month start are required"
            });
        }

        const [result] = await db.query(
            `UPDATE category_budgets
             SET category = ?, spending_limit = ?, month_start = ?
             WHERE category_budget_id = ? AND user_id = ?`,
            [
                category.trim(),
                Number(spending_limit),
                month_start,
                id,
                req.userId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category budget not found"
            });
        }

        res.json({
            message: "Category budget updated successfully"
        });

    } catch (error) {
        console.error("Update category budget error:", error);
        res.status(500).json({
            message: "Failed to update category budget"
        });
    }
});

// 4. DELETE a category budget
router.delete("/:id", async (req, res) => {
    try {
        const [result] = await db.query(
            `DELETE FROM category_budgets
             WHERE category_budget_id = ? AND user_id = ?`,
            [req.params.id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category budget not found"
            });
        }

        res.json({
            message: "Category budget deleted successfully"
        });

    } catch (error) {
        console.error("Delete category budget error:", error);
        res.status(500).json({
            message: "Failed to delete category budget"
        });
    }
});

export default router;
