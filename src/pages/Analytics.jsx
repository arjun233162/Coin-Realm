
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ReceiptText, Wallet, Target, ChartNoAxesCombined,
  Calculator, Settings, LogOut, TrendingUp, TrendingDown, IndianRupee,
  PiggyBank, BarChart3, PieChart
} from "lucide-react";
import "../Dashboard.css";
import "../Analytics.css";

const API_URL = "http://localhost:5000/api/transactions";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getDate = (transaction) => {
  const value = transaction.date || transaction.createdAt;
  if (!value) return null;

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  return Number.isNaN(date.getTime()) ? null : date;
};

const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const monthLabel = (date) =>
  date.toLocaleDateString("en-IN", { month: "short" });

export default function Analytics() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [period, setPeriod] = useState("6");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("coinrealmUser") || "{}");
    } catch {
      return {};
    }
  })();

  const userName = user?.name || user?.fullName || "User";

  // Fetch transactions from backend
  useEffect(() => {
    const loadTransactions = async () => {
      const token = localStorage.getItem("coinrealmToken");

      if (!token) {
        setApiError("You are not logged in. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        setApiError("");

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error(data.message || "Could not load transactions.");
        }

        if (!Array.isArray(data)) {
          throw new Error("Unexpected response from the transactions API.");
        }

        setTransactions(
          data.map((item) => ({
            id: item.transaction_id,
            title: item.title,
            description: item.title,
            amount: Number(item.amount),
            type: item.type,
            category: item.category,
            date: String(item.transaction_date).slice(0, 10),
          }))
        );
      } catch (error) {
        setApiError(error.message || "Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, []);

  const datedTransactions = useMemo(
    () =>
      transactions
        .map((item) => ({ ...item, parsedDate: getDate(item) }))
        .filter((item) => item.parsedDate && Number(item.amount) > 0),
    [transactions]
  );

  const currentMonth = monthKey(new Date());

  const currentMonthTransactions = useMemo(
    () =>
      datedTransactions.filter(
        (item) => monthKey(item.parsedDate) === currentMonth
      ),
    [datedTransactions, currentMonth]
  );

  const isIncome = (item) =>
    String(item.type || "").toLowerCase() === "income";

  const isExpense = (item) =>
    String(item.type || "").toLowerCase() === "expense";

  const currentIncome = currentMonthTransactions
    .filter(isIncome)
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const currentExpense = currentMonthTransactions
    .filter(isExpense)
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const currentBalance = currentIncome - currentExpense;

  // Monthly income and expense chart data
  const monthData = useMemo(() => {
    const count = Number(period);
    const now = new Date();

    return Array.from({ length: count }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (count - 1 - index),
        1
      );

      const key = monthKey(date);

      const monthItems = datedTransactions.filter(
        (item) => monthKey(item.parsedDate) === key
      );

      return {
        key,
        label: monthLabel(date),
        income: monthItems
          .filter(isIncome)
          .reduce((sum, item) => sum + Number(item.amount), 0),
        expense: monthItems
          .filter(isExpense)
          .reduce((sum, item) => sum + Number(item.amount), 0),
      };
    });
  }, [datedTransactions, period]);

  const maxMonthlyValue = Math.max(
    1,
    ...monthData.flatMap((item) => [item.income, item.expense])
  );

  // Spending by category
  const categoryData = useMemo(() => {
    const totals = {};

    currentMonthTransactions.filter(isExpense).forEach((item) => {
      const category = item.category || "Other";

      totals[category] = (totals[category] || 0) + Number(item.amount);
    });

    return Object.entries(totals)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [currentMonthTransactions]);

  const categoryTotal = categoryData.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const recentTransactions = useMemo(
    () =>
      [...datedTransactions]
        .sort((a, b) => b.parsedDate - a.parsedDate)
        .slice(0, 5),
    [datedTransactions]
  );

  const logout = () => {
    localStorage.removeItem("coinrealmLoggedIn");
    localStorage.removeItem("coinrealmToken");
    localStorage.removeItem("coinrealmUser");
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <PiggyBank size={27} />
          <span>Coin Realm</span>
        </div>

        <nav className="dashboard-nav">
          <Link to="/dashboard">
            <LayoutDashboard size={19} />Dashboard
          </Link>
          <Link to="/transactions">
            <ReceiptText size={19} />Transactions
          </Link>
          <Link to="/budget">
            <Wallet size={19} />Budget
          </Link>
          <Link to="/goals">
            <Target size={19} />Savings Goals
          </Link>
          <Link to="/analytics" className="active">
            <ChartNoAxesCombined size={19} />Analytics
          </Link>
          <Link to="/calculator">
            <Calculator size={19} />Calculator
          </Link>
          <Link to="/settings">
            <Settings size={19} />Settings
          </Link>
        </nav>

        <button className="dashboard-logout" onClick={logout}>
          <LogOut size={18} />Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-eyebrow">
              UNDERSTAND YOUR MONEY
            </span>
            <h2>Analytics</h2>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </span>
            <span>{userName}</span>
          </div>
        </header>

        <section className="dashboard-welcome analytics-welcome">
          <div>
            <p className="dashboard-eyebrow">
              YOUR FINANCIAL SNAPSHOT
            </p>
            <h1>See the bigger picture.</h1>
            <p>
              Understand your income, expenses and spending patterns
              from the transactions you record.
            </p>
          </div>

          <div className="analytics-period-control">
            <label htmlFor="analytics-period">Trend period</label>
            <select
              id="analytics-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="3">Last 3 months</option>
              <option value="6">Last 6 months</option>
              <option value="12">Last 12 months</option>
            </select>
          </div>
        </section>

        <section className="summary-grid analytics-summary">
          <article className="summary-card">
            <div className="analytics-icon income">
              <TrendingUp />
            </div>
            <p>Income this month</p>
            <h2>{money(currentIncome)}</h2>
            <span>Based on recorded income</span>
          </article>

          <article className="summary-card">
            <div className="analytics-icon expense">
              <TrendingDown />
            </div>
            <p>Expenses this month</p>
            <h2>{money(currentExpense)}</h2>
            <span>Based on recorded expenses</span>
          </article>

          <article className="summary-card">
            <div className="analytics-icon balance">
              <IndianRupee />
            </div>
            <p>Net this month</p>
            <h2 className={currentBalance < 0 ? "analytics-negative" : ""}>
              {money(currentBalance)}
            </h2>
            <span>Income minus expenses</span>
          </article>

          <article className="summary-card">
            <div className="analytics-icon count">
              <ReceiptText />
            </div>
            <p>Transactions this month</p>
            <h2>{currentMonthTransactions.length}</h2>
            <span>Entries recorded this month</span>
          </article>
        </section>

        {apiError && (
          <p className="analytics-footnote" role="alert">
            {apiError}
          </p>
        )}

        {loading ? (
          <div className="dashboard-panel analytics-panel">
            <div className="analytics-empty">
              Loading your financial analytics...
            </div>
          </div>
        ) : (
          <>
            <section className="analytics-chart-grid">
              <article className="dashboard-panel analytics-panel">
                <div className="analytics-panel-heading">
                  <div>
                    <h2>Income vs expenses</h2>
                    <p>Monthly comparison</p>
                  </div>
                  <BarChart3 />
                </div>

                {monthData.every(
                  (item) => item.income === 0 && item.expense === 0
                ) ? (
                  <div className="analytics-empty">
                    No dated transactions found for this period.
                  </div>
                ) : (
                  <>
                    <div className="analytics-legend">
                      <span>
                        <i className="legend-income" />Income
                      </span>
                      <span>
                        <i className="legend-expense" />Expenses
                      </span>
                    </div>

                    <div className="analytics-bar-chart">
                      {monthData.map((item) => (
                        <div
                          className="analytics-month-column"
                          key={item.key}
                        >
                          <div className="analytics-bars">
                            <div
                              className="analytics-bar income-bar"
                              title={`Income: ${money(item.income)}`}
                              style={{
                                height: `${
                                  Math.max(
                                    item.income ? 3 : 0,
                                    (item.income / maxMonthlyValue) * 100
                                  )
                                }%`,
                              }}
                            />

                            <div
                              className="analytics-bar expense-bar"
                              title={`Expenses: ${money(item.expense)}`}
                              style={{
                                height: `${
                                  Math.max(
                                    item.expense ? 3 : 0,
                                    (item.expense / maxMonthlyValue) * 100
                                  )
                                }%`,
                              }}
                            />
                          </div>
                          <span>{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </article>

              <article className="dashboard-panel analytics-panel">
                <div className="analytics-panel-heading">
                  <div>
                    <h2>Spending by category</h2>
                    <p>This month</p>
                  </div>
                  <PieChart />
                </div>

                {categoryData.length === 0 ? (
                  <div className="analytics-empty">
                    No expense categories to show this month.
                  </div>
                ) : (
                  <div className="analytics-category-list">
                    {categoryData.map((item) => {
                      const share = categoryTotal
                        ? (item.amount / categoryTotal) * 100
                        : 0;

                      return (
                        <div
                          className="analytics-category-item"
                          key={item.name}
                        >
                          <div className="analytics-category-heading">
                            <strong>{item.name}</strong>
                            <span>
                              {money(item.amount)} · {share.toFixed(0)}%
                            </span>
                          </div>

                          <div className="analytics-category-track">
                            <div style={{ width: `${share}%` }} />
                          </div>
                        </div>
                      );
                    })}

                    <div className="analytics-category-total">
                      <span>Total categorized expenses</span>
                      <strong>{money(categoryTotal)}</strong>
                    </div>
                  </div>
                )}
              </article>
            </section>

            <section className="dashboard-panel analytics-recent-panel">
              <div className="analytics-panel-heading">
                <div>
                  <h2>Recent transactions</h2>
                  <p>Your latest recorded entries</p>
                </div>
                <Link to="/transactions">View all</Link>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="analytics-empty">
                  Add transactions to see your activity here.
                </div>
              ) : (
                <div className="analytics-table-wrap">
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <th>Description</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Amount</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentTransactions.map((item) => (
                        <tr key={item.id}>
                          <td>
                            {item.description || item.title || "Transaction"}
                          </td>
                          <td>{item.category || "Other"}</td>
                          <td>
                            {item.parsedDate.toLocaleDateString("en-IN")}
                          </td>
                          <td>
                            <span
                              className={
                                isIncome(item)
                                  ? "analytics-type income-type"
                                  : "analytics-type expense-type"
                              }
                            >
                              {item.type || "Unknown"}
                            </span>
                          </td>
                          <td
                            className={
                              isIncome(item)
                                ? "analytics-amount-income"
                                : "analytics-amount-expense"
                            }
                          >
                            {isIncome(item) ? "+" : isExpense(item) ? "−" : ""}
                            {money(item.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        <p className="analytics-footnote">
          Analytics displays transactions retrieved from your Coin Realm
          account. Only entries with a valid date and positive amount are
          included in charts and summaries.
        </p>
      </main>
    </div>
  );
}
