
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Get the logged-in user's savings goals table
function getUserTable(userId) {
    const id = Number(userId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid user ID.");
    }

    return `user_${id}_savings_goals`;
}

// 1. GET all goals
router.get("/", async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const [rows] = await db.query(
            `SELECT * FROM \`${table}\`
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.userId]
        );

        res.json(rows);

    } catch (error) {
        console.error("Get goals error:", error);
        res.status(500).json({
            message: "Failed to fetch goals"
        });
    }
});

// 2. CREATE a savings goal
router.post("/", async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const {
            goal_name,
            target_amount,
            saved_amount = 0,
            target_date,
            description
        } = req.body;

        if (
            !goal_name?.trim() ||
            !Number.isFinite(Number(target_amount)) ||
            Number(target_amount) <= 0 ||
            !Number.isFinite(Number(saved_amount)) ||
            Number(saved_amount) < 0 ||
            Number(saved_amount) > Number(target_amount)
        ) {
            return res.status(400).json({
                message: "Please provide valid goal details"
            });
        }

        const [result] = await db.query(
            `INSERT INTO \`${table}\`
             (user_id, goal_name, target_amount, saved_amount, target_date, description)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                req.userId,
                goal_name.trim(),
                Number(target_amount),
                Number(saved_amount),
                target_date || null,
                description || null
            ]
        );

        res.status(201).json({
            message: "Savings goal created successfully",
            goal_id: result.insertId
        });

    } catch (error) {
        console.error("Create goal error:", error);
        res.status(500).json({
            message: "Failed to create goal"
        });
    }
});

// 3. UPDATE a savings goal
router.put("/:id", async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const {
            goal_name,
            target_amount,
            saved_amount,
            target_date,
            description
        } = req.body;

        if (
            !goal_name?.trim() ||
            !Number.isFinite(Number(target_amount)) ||
            Number(target_amount) <= 0 ||
            !Number.isFinite(Number(saved_amount)) ||
            Number(saved_amount) < 0 ||
            Number(saved_amount) > Number(target_amount)
        ) {
            return res.status(400).json({
                message: "Please provide valid goal details"
            });
        }

        const [result] = await db.query(
            `UPDATE \`${table}\`
             SET goal_name = ?, target_amount = ?, saved_amount = ?,
                 target_date = ?, description = ?
             WHERE goal_id = ? AND user_id = ?`,
            [
                goal_name.trim(),
                Number(target_amount),
                Number(saved_amount),
                target_date || null,
                description || null,
                req.params.id,
                req.userId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        res.json({
            message: "Savings goal updated successfully"
        });

    } catch (error) {
        console.error("Update goal error:", error);
        res.status(500).json({
            message: "Failed to update goal"
        });
    }
});

// 4. DELETE a savings goal
router.delete("/:id", async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const [result] = await db.query(
            `DELETE FROM \`${table}\`
             WHERE goal_id = ? AND user_id = ?`,
            [req.params.id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        res.json({
            message: "Savings goal deleted successfully"
        });

    } catch (error) {
        console.error("Delete goal error:", error);
        res.status(500).json({
            message: "Failed to delete goal"
        });
    }
});

export default router;
