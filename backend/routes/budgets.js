
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All budget routes require login
router.use(authMiddleware);

// Get the logged-in user's budget table
function getUserTable(userId) {
    const id = Number(userId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid user ID.");
    }

    return `user_${id}_budgets`;
}

// 1. GET all budgets
router.get("/", async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const [rows] = await db.query(
            `SELECT * FROM \`${table}\`
             WHERE user_id = ?
             ORDER BY month_start DESC`,
            [req.userId]
        );

        res.json(rows);

    } catch (error) {
        console.error("Get budgets error:", error);
        res.status(500).json({
            message: "Failed to fetch budgets"
        });
    }
});

// 2. ADD a new budget
router.post("/", async (req, res) => {
    try {
        const table = getUserTable(req.userId);
        const { monthly_limit, month_start } = req.body;

        if (
            monthly_limit === undefined ||
            !Number.isFinite(Number(monthly_limit)) ||
            Number(monthly_limit) <= 0 ||
            !month_start
        ) {
            return res.status(400).json({
                message: "Valid monthly limit and month start are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO \`${table}\`
            (user_id, monthly_limit, month_start)
            VALUES (?, ?, ?)`,
            [req.userId, Number(monthly_limit), month_start]
        );

        res.status(201).json({
            message: "Budget created successfully",
            budget_id: result.insertId
        });

    } catch (error) {
        console.error("Add budget error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "A budget already exists for this month"
            });
        }

        res.status(500).json({
            message: "Failed to create budget"
        });
    }
});

// 3. UPDATE a budget
router.put("/:id", async (req, res) => {
    try {
        const table = getUserTable(req.userId);
        const { monthly_limit, month_start } = req.body;
        const { id } = req.params;

        if (
            !Number.isFinite(Number(monthly_limit)) ||
            Number(monthly_limit) <= 0 ||
            !month_start
        ) {
            return res.status(400).json({
                message: "Valid monthly limit and month start are required"
            });
        }

        const [result] = await db.query(
            `UPDATE \`${table}\`
             SET monthly_limit = ?, month_start = ?
             WHERE budget_id = ? AND user_id = ?`,
            [Number(monthly_limit), month_start, id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.json({
            message: "Budget updated successfully"
        });

    } catch (error) {
        console.error("Update budget error:", error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "A budget already exists for this month"
            });
        }

        res.status(500).json({
            message: "Failed to update budget"
        });
    }
});

// 4. DELETE a budget
router.delete("/:id", async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const [result] = await db.query(
            `DELETE FROM \`${table}\`
             WHERE budget_id = ? AND user_id = ?`,
            [req.params.id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.json({
            message: "Budget deleted successfully"
        });

    } catch (error) {
        console.error("Delete budget error:", error);

        res.status(500).json({
            message: "Failed to delete budget"
        });
    }
});

export default router;
