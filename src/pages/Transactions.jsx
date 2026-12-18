
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet, LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined,
  Target, Calculator, Settings, LogOut, Menu, Plus, Search,
  Trash2, Utensils, Car, ShoppingBag, House, CircleDollarSign,
  ArrowUpRight, ArrowDownRight
} from "lucide-react";

import "../Dashboard.css";
import "../Transactions.css";

const API_URL = "http://localhost:5000/api/transactions";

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
  }).format(Number(amount) || 0);

const todayString = () => new Date().toISOString().slice(0, 10);

function getCategoryIcon(category) {
  const icons = {
    Food: Utensils,
    Transport: Car,
    Shopping: ShoppingBag,
    Housing: House,
    Income: CircleDollarSign,
  };

  return icons[category] || CircleDollarSign;
}

export default function Transactions() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    type: "expense",
    category: "Food",
    amount: "",
    date: todayString(),
  });

  // Fetch transactions belonging to the logged-in user
  const loadTransactions = useCallback(async () => {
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
          amount: Number(item.amount),
          type: item.type,
          category: item.category,
          date: item.transaction_date
            ? String(item.transaction_date).slice(0, 10)
            : "",
        }))
      );
    } catch (error) {
      setApiError(error.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data when the page opens and refresh when needed
 useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  loadTransactions();

  const refresh = () => {
    loadTransactions();
  };

  window.addEventListener("focus", refresh);
  window.addEventListener("coinrealmTransactionsUpdated", refresh);

  return () => {
    window.removeEventListener("focus", refresh);
    window.removeEventListener("coinrealmTransactionsUpdated", refresh);
  };
}, [loadTransactions]);

  // Calculate totals
  const totals = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }, [transactions]);

  const categories = [
    ...new Set(transactions.map((item) => item.category).filter(Boolean)),
  ];

  // Search and filter transactions
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      `${item.title} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType =
      typeFilter === "all" || item.type === typeFilter;

    const matchesCategory =
      categoryFilter === "all" ||
      item.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  // Add a new transaction
  async function addTransaction(event) {
    event.preventDefault();

    const amount = Number(form.amount);

    if (
      !form.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !form.date
    ) {
      setApiError("Enter a transaction name, valid amount, and date.");
      return;
    }

    const token = localStorage.getItem("coinrealmToken");

    if (!token) {
      setApiError("Your session has expired. Please log in again.");
      return;
    }

    setSaving(true);
    setApiError("");

    try {
      const payload = {
        title: form.title.trim(),
        amount,
        type: form.type,
        category: form.type === "income" ? "Income" : form.category,
        transaction_date: form.date,
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not save transaction.");
      }

      await loadTransactions();

      window.dispatchEvent(
        new Event("coinrealmTransactionsUpdated")
      );

      setForm({
        title: "",
        type: "expense",
        category: "Food",
        amount: "",
        date: todayString(),
      });

      setModalOpen(false);
    } catch (error) {
      setApiError(error.message || "Could not save transaction.");
    } finally {
      setSaving(false);
    }
  }

  // Delete a transaction
  async function deleteTransaction(id) {
    if (!window.confirm("Delete this transaction?")) return;

    const token = localStorage.getItem("coinrealmToken");

    if (!token) {
      setApiError("Your session has expired. Please log in again.");
      return;
    }

    try {
      setApiError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not delete transaction.");
      }

      setTransactions((current) =>
        current.filter((item) => item.id !== id)
      );

      window.dispatchEvent(
        new Event("coinrealmTransactionsUpdated")
      );
    } catch (error) {
      setApiError(error.message || "Could not delete transaction.");
    }
  }

  function logout() {
    localStorage.removeItem("coinrealmLoggedIn");
    localStorage.removeItem("coinrealmToken");
    localStorage.removeItem("coinrealmUser");
    navigate("/login");
  }

  // Read the logged-in user's name safely
  const savedUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("coinrealmUser") || "null"
      );
    } catch {
      return null;
    }
  })();

  const firstName =
    savedUser?.name?.trim().split(/\s+/)[0] ||
    savedUser?.fullName?.trim().split(/\s+/)[0] ||
    "there";

  return (
    <div className="dashboard-layout">

      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon">
            <Wallet size={23} />
          </span>
          <span>
            Coin<span>Realm</span>
          </span>
        </Link>

        <div className="sidebar-caption">WORKSPACE</div>

        <nav className="dashboard-nav">
          {navItems.map(({ label, path, icon: Icon }) => (
            <Link
              key={label}
              to={path}
              className={`dashboard-nav-link ${
                label === "Transactions" ? "active" : ""
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>

              {label === "Transactions" && (
                <span className="active-dot" />
              )}
            </Link>
          ))}
        </nav>

        <div className="sidebar-goal-card">
          <div className="sidebar-goal-icon">
            <Target size={21} />
          </div>

          <strong>Keep moving forward</strong>
          <p>Every small saving brings your goals closer.</p>
          <Link to="/dashboard">Back to dashboard</Link>
        </div>

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </aside>

      <main className="dashboard-main transactions-page">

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
              <div className="breadcrumb">
                Workspace / Transactions
              </div>
              <h1>Transactions</h1>
            </div>
          </div>

          <div className="topbar-right">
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
            <div className="eyebrow">MONEY MOVEMENTS</div>
            <h2>All transactions</h2>
            <p>
              Review and manage your recorded income and expenses.
            </p>
          </div>

          <button
            className="dashboard-primary-button"
            onClick={() => {
              setApiError("");
              setModalOpen(true);
            }}
          >
            <Plus size={18} /> Add transaction
          </button>
        </section>

        {apiError && (
          <div role="alert" className="api-error-message">
            {apiError}
          </div>
        )}

        {loading && (
          <div className="api-loading-message">
            Loading transactions...
          </div>
        )}

        <section className="summary-grid transaction-summary-grid">

          <article className="summary-card">
            <div className="summary-card-top">
              <span>Total income</span>
              <span className="summary-icon income-icon">
                <ArrowDownRight size={20} />
              </span>
            </div>

            <strong>{currency(totals.income)}</strong>
            <div className="summary-foot">Recorded income</div>
          </article>

          <article className="summary-card">
            <div className="summary-card-top">
              <span>Total expenses</span>
              <span className="summary-icon expense-icon">
                <ArrowUpRight size={20} />
              </span>
            </div>

            <strong>{currency(totals.expenses)}</strong>
            <div className="summary-foot">Recorded spending</div>
          </article>

          <article className="summary-card">
            <div className="summary-card-top">
              <span>Net balance</span>
              <span className="summary-icon">
                <Wallet size={20} />
              </span>
            </div>

            <strong>{currency(totals.balance)}</strong>
            <div className="summary-foot">Income − expenses</div>
          </article>

        </section>

        <section className="dashboard-panel transactions-panel">

          <div className="panel-heading transaction-heading">
            <div>
              <h3>Transaction history</h3>
              <p>{filteredTransactions.length} records found</p>
            </div>

            <div className="transaction-tools transactions-filters">

              <label className="transaction-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search transactions"
                />
              </label>

              <select
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
              >
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value)
                }
              >
                <option value="all">All categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

            </div>
          </div>

          <div className="transaction-table-wrap">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>TRANSACTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>TYPE</th>
                  <th>AMOUNT</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((item) => {
                  const Icon = getCategoryIcon(item.category);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="transaction-name">
                          <span
                            className={`transaction-category-icon ${item.type}`}
                          >
                            <Icon size={17} />
                          </span>
                          <strong>{item.title}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="category-pill">
                          {item.category}
                        </span>
                      </td>

                      <td className="transaction-date">
                        {item.date}
                      </td>

                      <td>
                        <span
                          className={`transaction-type-pill ${item.type}`}
                        >
                          {item.type}
                        </span>
                      </td>

                      <td
                        className={
                          item.type === "income"
                            ? "amount-income"
                            : "amount-expense"
                        }
                      >
                        {item.type === "income" ? "+" : "−"}
                        {currency(item.amount)}
                      </td>

                      <td>
                        <button
                          className="delete-transaction"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => deleteTransaction(item.id)}
                          title="Delete transaction"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty-transactions">
                      {loading
                        ? "Loading transactions..."
                        : "No matching transactions found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>CoinRealm · Personal finance workspace</span>
          <span>
            Stored securely in your CoinRealm account · Not connected to a bank
          </span>
        </footer>

      </main>

      {modalOpen && (
        <div
          className="transaction-modal-backdrop"
          onClick={() => setModalOpen(false)}
        >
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

              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form
              className="transaction-form"
              onSubmit={addTransaction}
            >

              <label>Transaction name</label>
              <input
                value={form.title}
                onChange={(event) =>
                  setForm({
                    ...form,
                    title: event.target.value,
                  })
                }
                placeholder="e.g. Grocery shopping"
                maxLength="100"
                required
              />

              <label>Transaction type</label>
              <select
                value={form.type}
                onChange={(event) =>
                  setForm({
                    ...form,
                    type: event.target.value,
                    category:
                      event.target.value === "income"
                        ? "Income"
                        : "Food",
                  })
                }
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              {form.type === "expense" && (
                <>
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category: event.target.value,
                      })
                    }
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

              <label>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm({
                    ...form,
                    date: event.target.value,
                  })
                }
                required
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(event) =>
                  setForm({
                    ...form,
                    amount: event.target.value,
                  })
                }
                placeholder="Enter amount"
                required
              />

              <button
                type="submit"
                className="dashboard-primary-button modal-submit"
                disabled={saving}
              >
                <Plus size={17} />
                {saving ? "Saving..." : "Save transaction"}
              </button>

            </form>
          </section>
        </div>
      )}

    </div>
  );
}
