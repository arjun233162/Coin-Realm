
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get only the logged-in user's transactions
router.get("/", authMiddleware, async (req, res) => {
    try {
        const [transactions] = await db.execute(
            `SELECT * FROM transactions
             WHERE user_id = ?
             ORDER BY transaction_date DESC`,
            [req.userId]
        );

        res.json(transactions);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Could not fetch transactions."
        });
    }
});

// Add a transaction
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, amount, type, category, transaction_date } = req.body;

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
            `INSERT INTO transactions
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
        console.error(error);
        res.status(500).json({
            message: "Could not add transaction."
        });
    }
});

// Delete only the logged-in user's transaction
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const [result] = await db.execute(
            `DELETE FROM transactions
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
        console.error(error);
        res.status(500).json({
            message: "Could not delete transaction."
        });
    }
});

export default router;
