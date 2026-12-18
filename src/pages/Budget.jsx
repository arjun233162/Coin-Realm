
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet, LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined,
  Target, Calculator, Settings, LogOut, Menu, Plus, Pencil,
  Trash2, Utensils, Car, ShoppingBag, House, HeartPulse,
  GraduationCap, CircleDollarSign, AlertTriangle, CheckCircle2, X
} from "lucide-react";
import "../Dashboard.css";
import "../Budget.css";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { label: "Budget", path: "/budget", icon: Wallet },
  { label: "Goals", path: "/goals", icon: Target },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { label: "Calculator", path: "/calculator", icon: Calculator },
  { label: "Settings", path: "/settings", icon: Settings },
];

const categoryOptions = [
  { name: "Food", icon: Utensils },
  { name: "Transport", icon: Car },
  { name: "Shopping", icon: ShoppingBag },
  { name: "Housing", icon: House },
  { name: "Health", icon: HeartPulse },
  { name: "Education", icon: GraduationCap },
  { name: "Other", icon: CircleDollarSign },
];

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function Budget() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [categoryBudgets, setCategoryBudgets] = useState([]);

  const [overallInput, setOverallInput] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    category: "Food",
    limit: "",
  });

  const now = new Date();

  const currentMonthStart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    "01",
  ].join("-");

  const currentBudget = budgets.find(
    (item) =>
      String(item.month_start).slice(0, 10) === currentMonthStart
  );

  // LOAD DATA FROM BACKEND
  useEffect(() => {
    const token = localStorage.getItem("coinrealmToken");

    if (!token) {
      navigate("/login");
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    async function loadBudgetData() {
      try {
        const [
          transactionResponse,
          budgetResponse,
          categoryResponse,
        ] = await Promise.all([
          fetch("http://localhost:5000/api/transactions", { headers }),
          fetch("http://localhost:5000/api/budgets", { headers }),
          fetch("http://localhost:5000/api/category-budgets", { headers }),
        ]);

        if (
          transactionResponse.status === 401 ||
          budgetResponse.status === 401 ||
          categoryResponse.status === 401
        ) {
          localStorage.removeItem("coinrealmToken");
          localStorage.removeItem("coinrealmUser");
          localStorage.removeItem("coinrealmLoggedIn");
          navigate("/login");
          return;
        }

        if (
          !transactionResponse.ok ||
          !budgetResponse.ok ||
          !categoryResponse.ok
        ) {
          throw new Error("Could not load budget information.");
        }

        const [
          transactionData,
          budgetData,
          categoryData,
        ] = await Promise.all([
          transactionResponse.json(),
          budgetResponse.json(),
          categoryResponse.json(),
        ]);

        setTransactions(transactionData);
        setBudgets(budgetData);

        setCategoryBudgets(
          categoryData.map((item) => ({
            id: item.category_budget_id,
            category: item.category,
            limit: Number(item.spending_limit),
            month_start: String(item.month_start).slice(0, 10),
          }))
        );

        const thisMonth = budgetData.find(
          (item) =>
            String(item.month_start).slice(0, 10) === currentMonthStart
        );

        setOverallInput(
          thisMonth ? String(thisMonth.monthly_limit) : ""
        );

      } catch (error) {
        console.error("Budget loading error:", error);
        window.alert(error.message);
      }
    }

    loadBudgetData();
  }, [navigate, currentMonthStart]);

  // EXPENSE CALCULATIONS
  const expenses = transactions.filter(
    (item) => item.type === "expense"
  );

  const totalSpent = expenses.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const categorySpending = expenses.reduce((result, item) => {
    const category = item.category || "Other";

    result[category] =
      (result[category] || 0) + (Number(item.amount) || 0);

    return result;
  }, {});

  const overallLimit = Number(currentBudget?.monthly_limit) || 0;
  const overallRemaining = overallLimit - totalSpent;

  const overallPercent =
    overallLimit > 0
      ? Math.min((totalSpent / overallLimit) * 100, 100)
      : 0;

  // SAVE OVERALL BUDGET
  async function saveOverallBudget(event) {
    event.preventDefault();

    const amount = Number(overallInput);

    if (!Number.isFinite(amount) || amount <= 0) {
      window.alert("Enter a valid overall budget.");
      return;
    }

    const token = localStorage.getItem("coinrealmToken");

    try {
      const response = await fetch(
        currentBudget
          ? `http://localhost:5000/api/budgets/${currentBudget.budget_id}`
          : "http://localhost:5000/api/budgets",
        {
          method: currentBudget ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            monthly_limit: amount,
            month_start: currentMonthStart,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save overall budget.");
      }

      const refresh = await fetch(
        "http://localhost:5000/api/budgets",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!refresh.ok) {
        throw new Error("Budget saved, but refreshing failed.");
      }

      setBudgets(await refresh.json());

      window.alert("Overall budget saved successfully!");

    } catch (error) {
      console.error("Save overall budget error:", error);
      window.alert(error.message);
    }
  }

  // OPEN ADD MODAL
  function openAddModal() {
    setEditingId(null);
    setForm({
      category: "Food",
      limit: "",
    });
    setModalOpen(true);
  }

  // OPEN EDIT MODAL
  function openEditModal(item) {
    setEditingId(item.id);

    setForm({
      category: item.category,
      limit: String(item.limit),
    });

    setModalOpen(true);
  }

  // SAVE CATEGORY BUDGET
  async function saveCategoryBudget(event) {
    event.preventDefault();

    const limit = Number(form.limit);

    if (!Number.isFinite(limit) || limit <= 0) {
      window.alert("Enter a valid category budget.");
      return;
    }

    const token = localStorage.getItem("coinrealmToken");

    try {
      const response = await fetch(
        editingId !== null
          ? `http://localhost:5000/api/category-budgets/${editingId}`
          : "http://localhost:5000/api/category-budgets",
        {
          method: editingId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            category: form.category,
            spending_limit: limit,
            month_start: currentMonthStart,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save category budget.");
      }

      const refresh = await fetch(
        "http://localhost:5000/api/category-budgets",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!refresh.ok) {
        throw new Error("Budget saved, but refreshing failed.");
      }

      const refreshed = await refresh.json();

      setCategoryBudgets(
        refreshed.map((item) => ({
          id: item.category_budget_id,
          category: item.category,
          limit: Number(item.spending_limit),
          month_start: String(item.month_start).slice(0, 10),
        }))
      );

      setModalOpen(false);
      setEditingId(null);

      setForm({
        category: "Food",
        limit: "",
      });

    } catch (error) {
      console.error("Save category budget error:", error);
      window.alert(error.message);
    }
  }

  // DELETE CATEGORY BUDGET
  async function deleteCategoryBudget(id) {
    if (!window.confirm("Delete this category budget?")) {
      return;
    }

    const token = localStorage.getItem("coinrealmToken");

    try {
      const response = await fetch(
        `http://localhost:5000/api/category-budgets/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete category budget.");
      }

      setCategoryBudgets((current) =>
        current.filter((item) => item.id !== id)
      );

    } catch (error) {
      console.error("Delete category budget error:", error);
      window.alert(error.message);
    }
  }

  // LOGOUT
  function logout() {
    localStorage.removeItem("coinrealmLoggedIn");
    localStorage.removeItem("coinrealmToken");
    localStorage.removeItem("coinrealmUser");
    navigate("/login");
  }

  const savedUser = readJSON("coinrealmUser", null);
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
                label === "Budget" ? "active" : ""
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Budget" && (
                <span className="active-dot" />
              )}
            </Link>
          ))}
        </nav>

        <div className="sidebar-goal-card">
          <div className="sidebar-goal-icon">
            <Target size={21} />
          </div>
          <strong>Spend with purpose</strong>
          <p>Stay aware of your limits and keep your goals on track.</p>
          <Link to="/transactions">View transactions</Link>
        </div>

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </aside>

      <main className="dashboard-main budget-page">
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
              <div className="breadcrumb">Workspace / Budget</div>
              <h1>Budget management</h1>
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

        <section className="dashboard-welcome budget-welcome">
          <div>
            <div className="eyebrow">PLAN YOUR SPENDING</div>
            <h2>Make every rupee count.</h2>
            <p>
              Set spending limits and see how your recorded expenses use
              your budget.
            </p>
          </div>

          <button
            className="dashboard-primary-button"
            onClick={openAddModal}
          >
            <Plus size={18} /> Add category budget
          </button>
        </section>

        <section className="budget-overview-grid">
          <article className="dashboard-panel overall-budget-card">
            <div className="budget-card-heading">
              <div>
                <span className="eyebrow">OVERALL SPENDING LIMIT</span>
                <h3>Your total budget</h3>
              </div>

              <span className="budget-main-icon">
                <Wallet size={21} />
              </span>
            </div>

            <form
              className="overall-budget-form"
              onSubmit={saveOverallBudget}
            >
              <label htmlFor="overall-budget">
                Set your total budget (₹)
              </label>

              <div className="overall-budget-input-row">
                <input
                  id="overall-budget"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="e.g. 25000"
                  value={overallInput}
                  onChange={(event) =>
                    setOverallInput(event.target.value)
                  }
                />

                <button
                  type="submit"
                  className="dashboard-primary-button"
                >
                  Save budget
                </button>
              </div>
            </form>

            {overallLimit > 0 ? (
              <>
                <div className="overall-budget-numbers">
                  <div>
                    <span>Spent</span>
                    <strong>{currency(totalSpent)}</strong>
                  </div>

                  <div>
                    <span>Remaining</span>
                    <strong
                      className={
                        overallRemaining < 0
                          ? "budget-over"
                          : "budget-good"
                      }
                    >
                      {currency(overallRemaining)}
                    </strong>
                  </div>

                  <div>
                    <span>Limit</span>
                    <strong>{currency(overallLimit)}</strong>
                  </div>
                </div>

                <div className="budget-progress-track">
                  <div
                    className={`budget-progress-fill ${
                      overallPercent >= 100
                        ? "over-limit"
                        : overallPercent >= 80
                        ? "near-limit"
                        : ""
                    }`}
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>

                <div className="budget-progress-caption">
                  <span>
                    {Math.round(
                      (totalSpent / overallLimit) * 100
                    )}% of budget used
                  </span>

                  <span>
                    {totalSpent > overallLimit
                      ? "Limit exceeded"
                      : "Keep it up"}
                  </span>
                </div>

                {totalSpent > overallLimit && (
                  <div className="budget-alert danger">
                    <AlertTriangle size={16} />
                    You have exceeded your overall budget by{" "}
                    {currency(totalSpent - overallLimit)}.
                  </div>
                )}

                {totalSpent <= overallLimit &&
                  overallPercent >= 80 && (
                    <div className="budget-alert warning">
                      <AlertTriangle size={16} />
                      You have used at least 80% of your overall budget.
                    </div>
                  )}

                {overallPercent < 80 && (
                  <div className="budget-alert good">
                    <CheckCircle2 size={16} />
                    Your spending is within the overall limit.
                  </div>
                )}
              </>
            ) : (
              <div className="budget-empty-state">
                <CircleDollarSign size={25} />
                <span>
                  Set an overall budget to start tracking your spending
                  progress.
                </span>
              </div>
            )}
          </article>

          <article className="dashboard-panel budget-spent-card">
            <span className="eyebrow">RECORDED EXPENSES</span>
            <h3>{currency(totalSpent)}</h3>
            <p>
              Total expenses currently saved in your Transactions page.
            </p>

            <div className="spent-card-divider" />

            <div className="spent-card-stat">
              <span>Expense entries</span>
              <strong>{expenses.length}</strong>
            </div>

            <div className="spent-card-stat">
              <span>Category budgets</span>
              <strong>{categoryBudgets.length}</strong>
            </div>

            <Link to="/transactions" className="budget-view-link">
              Manage transactions →
            </Link>
          </article>
        </section>

        <section className="dashboard-panel category-budget-panel">
          <div className="panel-heading">
            <div>
              <h3>Category budgets</h3>
              <p>
                Compare your spending against each category limit.
              </p>
            </div>

            <button
              className="budget-add-small"
              onClick={openAddModal}
            >
              <Plus size={16} /> Add budget
            </button>
          </div>

          {categoryBudgets.length > 0 ? (
            <div className="category-budget-list">
              {categoryBudgets.map((item) => {
                const option = categoryOptions.find(
                  (entry) => entry.name === item.category
                );

                const Icon = option?.icon || CircleDollarSign;
                const spent = categorySpending[item.category] || 0;
                const remaining = item.limit - spent;

                const percent =
                  item.limit > 0
                    ? Math.min((spent / item.limit) * 100, 100)
                    : 0;

                const exceeded = spent > item.limit;

                return (
                  <article
                    className="category-budget-item"
                    key={item.id}
                  >
                    <div className="category-budget-top">
                      <div className="category-budget-title">
                        <span className="category-budget-icon">
                          <Icon size={18} />
                        </span>

                        <div>
                          <strong>{item.category}</strong>
                          <span>
                            {currency(spent)} spent of{" "}
                            {currency(item.limit)}
                          </span>
                        </div>
                      </div>

                      <div className="category-budget-actions">
                        <strong
                          className={
                            exceeded ? "budget-over" : "budget-good"
                          }
                        >
                          {currency(remaining)}{" "}
                          {remaining < 0 ? "over" : "left"}
                        </strong>

                        <button
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit ${item.category} budget`}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => deleteCategoryBudget(item.id)}
                          aria-label={`Delete ${item.category} budget`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="budget-progress-track">
                      <div
                        className={`budget-progress-fill ${
                          exceeded
                            ? "over-limit"
                            : percent >= 80
                            ? "near-limit"
                            : ""
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="budget-progress-caption">
                      <span>
                        {Math.round(percent)}% used
                      </span>

                      <span>
                        {exceeded
                          ? "Budget exceeded"
                          : percent >= 80
                          ? "Near limit"
                          : "Within budget"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="category-budget-empty">
              <Wallet size={28} />
              <strong>No category budgets yet</strong>
              <p>
                Add a category limit, such as ₹3,000 for Food or ₹2,000
                for Transport.
              </p>

              <button
                className="dashboard-primary-button"
                onClick={openAddModal}
              >
                <Plus size={17} /> Create your first budget
              </button>
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>CoinRealm · Personal finance workspace</span>
          <span>
            Budget calculations use manually recorded transactions.
          </span>
        </footer>
      </main>

      {modalOpen && (
        <div
          className="transaction-modal-backdrop"
          onClick={() => setModalOpen(false)}
        >
          <section
            className="transaction-modal budget-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-budget-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">CATEGORY LIMIT</span>
                <h2 id="category-budget-title">
                  {editingId !== null
                    ? "Edit category budget"
                    : "Add category budget"}
                </h2>
              </div>

              <button
                className="modal-close"
                aria-label="Close"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="transaction-form"
              onSubmit={saveCategoryBudget}
            >
              <label htmlFor="budget-category">Category</label>

              <select
                id="budget-category"
                value={form.category}
                onChange={(event) =>
                  setForm({
                    ...form,
                    category: event.target.value,
                  })
                }
                disabled={editingId !== null}
              >
                {categoryOptions.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>

              <label htmlFor="category-budget-limit">
                Budget limit (₹)
              </label>

              <input
                id="category-budget-limit"
                type="number"
                min="1"
                step="0.01"
                placeholder="Enter category limit"
                value={form.limit}
                onChange={(event) =>
                  setForm({
                    ...form,
                    limit: event.target.value,
                  })
                }
                required
              />

              <button
                type="submit"
                className="dashboard-primary-button modal-submit"
              >
                {editingId !== null
                  ? "Update budget"
                  : "Save category budget"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
