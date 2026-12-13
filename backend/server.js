
import authRoutes from "./routes/auth.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db.js";
import authMiddleware from "./middleware/authMiddleware.js";
import transactionRoutes from "./routes/transactions.js";
import budgetRoutes from "./routes/budgets.js";
import categoryBudgetRoutes from "./routes/categoryBudgets.js";
import savingsGoalRoutes from "./routes/savingsGoals.js";

dotenv.config();

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/category-budgets", categoryBudgetRoutes);
app.use("/api/savings-goals", savingsGoalRoutes);

app.get("/api/protected", authMiddleware, (req, res) => {
    res.json({
        success: true,
        message: "You are authenticated!",
        userId: req.userId
    });
});

app.get("/", (req, res) => {
    res.send("Coin Realm Backend is running!");
});

app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS databaseName"
        );

        res.json({
            success: true,
            message: "MySQL connected successfully!",
            database: rows[0].databaseName
        });
    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

const PORT = process.env.PORT || 5000;

// Start a local server only during local development.
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Coin Realm backend running on port ${PORT}`);
    });
}

export default app;
