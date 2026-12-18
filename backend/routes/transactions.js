
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get the logged-in user's table name
function getUserTable(userId) {
    const id = Number(userId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid user ID.");
    }

    return `user_${id}_transactions`;
}

// GET TRANSACTIONS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const [transactions] = await db.execute(
            `SELECT * FROM \`${table}\`
             WHERE user_id = ?
             ORDER BY transaction_date DESC`,
            [req.userId]
        );

        res.json(transactions);

    } catch (error) {
        console.error("Fetch transactions error:", error);

        res.status(500).json({
            message: "Could not fetch transactions."
        });
    }
});

// ADD TRANSACTION
router.post("/", authMiddleware, async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const {
            title,
            amount,
            type,
            category,
            transaction_date
        } = req.body;

        if (
            !title?.trim() ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0 ||
            !["income", "expense"].includes(type) ||
            !category?.trim() ||
            !transaction_date
        ) {
            return res.status(400).json({
                message: "Please provide valid transaction details."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO \`${table}\`
            (user_id, title, amount, type, category, transaction_date)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                req.userId,
                title.trim(),
                Number(amount),
                type,
                category.trim(),
                transaction_date
            ]
        );

        res.status(201).json({
            message: "Transaction added successfully!",
            transactionId: result.insertId
        });

    } catch (error) {
        console.error("Add transaction error:", error);

        res.status(500).json({
            message: "Could not add transaction."
        });
    }
});

// DELETE TRANSACTION
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const table = getUserTable(req.userId);

        const [result] = await db.execute(
            `DELETE FROM \`${table}\`
             WHERE transaction_id = ? AND user_id = ?`,
            [req.params.id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Transaction not found."
            });
        }

        res.json({
            message: "Transaction deleted successfully!"
        });

    } catch (error) {
        console.error("Delete transaction error:", error);

        res.status(500).json({
            message: "Could not delete transaction."
        });
    }
});

export default router;
