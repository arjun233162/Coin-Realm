
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Target,
  Calculator,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Search,
  Bell,
  ChevronDown,
  Utensils,
  Car,
  ShoppingBag,
  House,
  CircleDollarSign,
  Trash2,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import "../Dashboard.css";

const defaultTransactions = [
  { id: 1, title: "Grocery shopping", category: "Food", date: "Today", amount: 1250, type: "expense" },
  { id: 2, title: "Monthly salary", category: "Income", date: "Yesterday", amount: 35000, type: "income" },
  { id: 3, title: "Cab ride", category: "Transport", date: "Yesterday", amount: 280, type: "expense" },
  { id: 4, title: "Online shopping", category: "Shopping", date: "20 Oct", amount: 1899, type: "expense" },
];

const defaultGoals = [
  { id: 1, title: "New Laptop", saved: 28000, target: 50000, emoji: "💻" },
  { id: 2, title: "Dream Vacation", saved: 12500, target: 40000, emoji: "✈️" },
  { id: 3, title: "Emergency Fund", saved: 18000, target: 30000, emoji: "🛡️" },
];

const chartData = [
  { month: "May", income: 32000, expenses: 21000 },
  { month: "Jun", income: 35000, expenses: 24500 },
  { month: "Jul", income: 35000, expenses: 19000 },
  { month: "Aug", income: 38000, expenses: 27000 },
  { month: "Sep", income: 35000, expenses: 22500 },
  { month: "Oct", income: 40000, expenses: 24000 },
];

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { label: "Budget", path: "/budget", icon: Wallet },
  { label: "Goals", path: "/goals", icon: Target },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { label: "Calculator", path: "/calculator", icon: Calculator },
  { label: "Settings", path: "/settings", icon: Settings },
];

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function getStoredTransactions() {
  try {
    const stored = localStorage.getItem("coinrealmTransactions");
    return stored ? JSON.parse(stored) : defaultTransactions;
  } catch {
    return defaultTransactions;
  }
}

function getStoredGoals() {
  try {
    const stored = localStorage.getItem("coinrealmGoals");
    return stored ? JSON.parse(stored) : defaultGoals;
  } catch {
    return defaultGoals;
  }
}

function categoryIcon(category) {
  const icons = {
    Food: Utensils,
    Transport: Car,
    Shopping: ShoppingBag,
    Housing: House,
    Income: CircleDollarSign,
  };
  return icons[category] || CircleDollarSign;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState(getStoredTransactions);
  const [goals] = useState(getStoredGoals);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    category: "Food",
    amount: "",
    type: "expense",
  });

  useEffect(() => {
    localStorage.setItem("coinrealmTransactions", JSON.stringify(transactions));
  }, [transactions]);

  const totals = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  const filteredTransactions = transactions.filter((item) =>
    `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase())
  );

  function addTransaction(event) {
    event.preventDefault();

    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) return;

    const newTransaction = {
      id: Date.now(),
      title: form.title.trim(),
      category: form.type === "income" ? "Income" : form.category,
      date: "Today",
      amount,
      type: form.type,
    };

    setTransactions((current) => [newTransaction, ...current]);
    setForm({ title: "", category: "Food", amount: "", type: "expense" });
    setModalOpen(false);
  }

  function logout() {
    localStorage.removeItem("coinrealmLoggedIn");
    navigate("/login");
  }

  const savedUser = JSON.parse(localStorage.getItem("coinrealmUser") || "null");
  const firstName = savedUser?.name?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="dashboard-layout">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon"><Wallet size={23} /></span>
          <span>Coin<span>Realm</span></span>
        </Link>

        <div className="sidebar-caption">WORKSPACE</div>

        <nav className="dashboard-nav">
          {navItems.map(({ label, path, icon: Icon }) => (
            <Link
              key={label}
              to={path}
              className={`dashboard-nav-link ${label === "Dashboard" ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Dashboard" && <span className="active-dot" />}
            </Link>
          ))}
        </nav>

        <div className="sidebar-goal-card">
          <div className="sidebar-goal-icon"><Target size={21} /></div>
          <strong>Keep moving forward</strong>
          <p>Every small saving brings your goals closer.</p>
          <Link to="/goals">View your goals <ArrowUpRight size={15} /></Link>
        </div>

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              className="dashboard-menu-button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div>
              <div className="breadcrumb">Workspace / Dashboard</div>
              <h1>Dashboard</h1>
            </div>
          </div>

          <div className="topbar-right">
            <span className="current-period">October 2026 <ChevronDown size={15} /></span>
            <button className="topbar-icon" aria-label="Notifications">
              <Bell size={19} />
              <span />
            </button>
            <div className="user-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="topbar-user">
              <strong>{firstName}</strong>
              <span>Personal account</span>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <div className="eyebrow">YOUR FINANCIAL OVERVIEW</div>
            <h2>Welcome back, {firstName} <span>✦</span></h2>
            <p>Here's what's happening with your money today.</p>
          </div>
          <button className="dashboard-primary-button" onClick={() => setModalOpen(true)}>
            <Plus size={18} /> Add transaction
          </button>
        </section>

        <section className="summary-grid">
          <article className="summary-card balance-summary">
            <div className="summary-card-top">
              <span>Total balance</span>
              <span className="summary-icon"><Wallet size={20} /></span>
            </div>
            <strong>{currency(totals.balance)}</strong>
            <div className="summary-foot">
              <span className="summary-neutral">Demo total</span>
              <span>Income − expenses</span>
            </div>
          </article>

          <article className="summary-card">
            <div className="summary-card-top">
              <span>Total income</span>
              <span className="summary-icon income-icon"><ArrowDownRight size={20} /></span>
            </div>
            <strong>{currency(totals.income)}</strong>
            <div className="summary-foot">
              <span className="summary-positive"><TrendingUp size={14} /> Recorded income</span>
              <span>All entries</span>
            </div>
          </article>

          <article className="summary-card">
            <div className="summary-card-top">
              <span>Total expenses</span>
              <span className="summary-icon expense-icon"><ArrowUpRight size={20} /></span>
            </div>
            <strong>{currency(totals.expenses)}</strong>
            <div className="summary-foot">
              <span className="summary-neutral">Recorded spending</span>
              <span>All entries</span>
            </div>
          </article>

          <article className="summary-card">
            <div className="summary-card-top">
              <span>Savings goals</span>
              <span className="summary-icon goal-icon"><Target size={20} /></span>
            </div>
            <strong>{currency(goals.reduce((sum, goal) => sum + goal.saved, 0))}</strong>
            <div className="summary-foot">
              <span className="summary-positive">{goals.length} active goals</span>
              <Link to="/goals">View goals <ArrowUpRight size={13} /></Link>
            </div>
          </article>
        </section>

        <section className="dashboard-middle-grid">
          <article className="dashboard-panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Income vs. expenses</h3>
                <p>Your six-month financial overview</p>
              </div>
              <span className="chart-legend">
                <i className="legend-income" /> Income
                <i className="legend-expense" /> Expenses
              </span>
            </div>

            <div className="dashboard-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 12, right: 5, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffad5c" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#ffad5c" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6d85ff" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6d85ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#ffffff0d" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "#8e98aa", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: "#8e98aa", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${value / 1000}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#151c29",
                      border: "1px solid #303847",
                      borderRadius: 10,
                      color: "#fff",
                      fontSize: 12,
                    }}
                    formatter={(value) => currency(value)}
                  />
                  <Area type="monotone" dataKey="income" name="Income" stroke="#ffad5c" strokeWidth={2.5} fill="url(#incomeGradient)" />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#8295ff" strokeWidth={2.5} fill="url(#expenseGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="chart-disclaimer">Illustrative historical sample data.</p>
          </article>

          <article className="dashboard-panel goals-panel">
            <div className="panel-heading">
              <div>
                <h3>Savings goals</h3>
                <p>You're building good habits</p>
              </div>
              <Link to="/goals" className="panel-link">See all <ArrowUpRight size={14} /></Link>
            </div>

            <div className="goal-list">
              {goals.map((goal) => {
                const progress = Math.min(100, Math.round((goal.saved / goal.target) * 100));

                return (
                  <div className="goal-item" key={goal.id}>
                    <div className="goal-item-top">
                      <span className="goal-emoji">{goal.emoji}</span>
                      <div className="goal-item-title">
                        <strong>{goal.title}</strong>
                        <span>{currency(goal.saved)} of {currency(goal.target)}</span>
                      </div>
                      <b>{progress}%</b>
                    </div>
                    <div className="goal-progress-track">
                      <div style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <Link to="/goals" className="goal-add-link">
              <Plus size={16} /> Manage savings goals
            </Link>
          </article>
        </section>

        <section className="dashboard-panel transactions-panel">
          <div className="panel-heading transaction-heading">
            <div>
              <h3>Recent transactions</h3>
              <p>Your latest recorded money movements</p>
            </div>
            <div className="transaction-tools">
              <label className="transaction-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search transactions"
                  aria-label="Search transactions"
                />
              </label>
              <Link to="/transactions" className="panel-link">View all <ArrowUpRight size={14} /></Link>
            </div>
          </div>

          <div className="transaction-table-wrap">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>TRANSACTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.slice(0, 6).map((transaction) => {
                  const Icon = categoryIcon(transaction.category);

                  return (
                    <tr key={transaction.id}>
                      <td>
                        <div className="transaction-name">
                          <span className={`transaction-category-icon ${transaction.type}`}>
                            <Icon size={17} />
                          </span>
                          <strong>{transaction.title}</strong>
                        </div>
                      </td>
                      <td><span className="category-pill">{transaction.category}</span></td>
                      <td className="transaction-date">{transaction.date}</td>
                      <td className={transaction.type === "income" ? "amount-income" : "amount-expense"}>
                        {transaction.type === "income" ? "+" : "−"}{currency(transaction.amount)}
                      </td>
                      <td>
                        <button
                          className="delete-transaction"
                          aria-label={`Delete ${transaction.title}`}
                          title="Delete transaction"
                          onClick={() => setTransactions((current) => current.filter((item) => item.id !== transaction.id))}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-transactions">No matching transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>CoinRealm · Personal finance workspace</span>
          <span>Demo data only · Not connected to a bank</span>
        </footer>
      </main>

      {modalOpen && (
        <div className="transaction-modal-backdrop" onClick={() => setModalOpen(false)}>
          <section
            className="transaction-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">MONEY MOVEMENT</span>
                <h2 id="transaction-modal-title">Add transaction</h2>
              </div>
              <button className="modal-close" aria-label="Close" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form className="transaction-form" onSubmit={addTransaction}>
              <label htmlFor="transaction-title">Transaction name</label>
              <input
                id="transaction-title"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="e.g. Grocery shopping"
                required
                maxLength={70}
              />

              <label htmlFor="transaction-type">Transaction type</label>
              <select
                id="transaction-type"
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              {form.type === "expense" && (
                <>
                  <label htmlFor="transaction-category">Category</label>
                  <select
                    id="transaction-category"
                    value={form.category}
                    onChange={(event) => setForm({ ...form, category: event.target.value })}
                  >
                    <option>Food</option>
                    <option>Transport</option>
                    <option>Shopping</option>
                    <option>Housing</option>
                    <option>Health</option>
                    <option>Education</option>
                    <option>Other</option>
                  </select>
                </>
              )}

              <label htmlFor="transaction-amount">Amount (₹)</label>
              <input
                id="transaction-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                placeholder="Enter amount"
                required
              />

              <button type="submit" className="dashboard-primary-button modal-submit">
                <Plus size={17} /> Save transaction
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
