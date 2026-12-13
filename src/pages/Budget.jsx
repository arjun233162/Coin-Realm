import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Wallet, LayoutDashboard, ArrowLeftRight, ChartNoAxesCombined,
  Target, Calculator, Settings, LogOut, Menu, Plus, Pencil,
  Trash2, Utensils, Car, ShoppingBag, House, HeartPulse,
  GraduationCap, CircleDollarSign, AlertTriangle, CheckCircle2,
  X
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
  const [transactions] = useState(() => readJSON("coinrealmTransactions", []));
  const [budgetSettings, setBudgetSettings] = useState(() =>
    readJSON("coinrealmBudgets", { overallLimit: "", categories: [] })
  );
  const [overallInput, setOverallInput] = useState(
    String(budgetSettings.overallLimit || "")
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ category: "Food", limit: "" });

  useEffect(() => {
    localStorage.setItem("coinrealmBudgets", JSON.stringify(budgetSettings));
  }, [budgetSettings]);

  const expenses = transactions.filter((item) => item.type === "expense");

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [expenses]
  );

  const categorySpending = useMemo(() => {
    return expenses.reduce((result, item) => {
      const category = item.category || "Other";
      result[category] = (result[category] || 0) + (Number(item.amount) || 0);
      return result;
    }, {});
  }, [expenses]);

  const overallLimit = Number(budgetSettings.overallLimit) || 0;
  const overallRemaining = overallLimit - totalSpent;
  const overallPercent = overallLimit > 0
    ? Math.min((totalSpent / overallLimit) * 100, 100)
    : 0;

  function saveOverallBudget(event) {
    event.preventDefault();
    const amount = Number(overallInput);
    if (!Number.isFinite(amount) || amount <= 0) return;

    setBudgetSettings((current) => ({
      ...current,
      overallLimit: amount,
    }));
  }

  function openAddModal() {
    setEditingId(null);
    setForm({ category: "Food", limit: "" });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingId(item.id);
    setForm({ category: item.category, limit: String(item.limit) });
    setModalOpen(true);
  }

  function saveCategoryBudget(event) {
    event.preventDefault();
    const limit = Number(form.limit);
    if (!Number.isFinite(limit) || limit <= 0) return;

    setBudgetSettings((current) => {
      const existing = current.categories || [];
      if (editingId !== null) {
        return {
          ...current,
          categories: existing.map((item) =>
            item.id === editingId
              ? { ...item, category: form.category, limit }
              : item
          ),
        };
      }

      const duplicate = existing.some(
        (item) => item.category === form.category
      );
      if (duplicate) {
        window.alert("A budget for this category already exists. Please edit it instead.");
        return current;
      }

      return {
        ...current,
        categories: [
          ...existing,
          { id: Date.now(), category: form.category, limit },
        ],
      };
    });

    setModalOpen(false);
  }

  function deleteCategoryBudget(id) {
    if (window.confirm("Delete this category budget?")) {
      setBudgetSettings((current) => ({
        ...current,
        categories: current.categories.filter((item) => item.id !== id),
      }));
    }
  }

  function logout() {
    localStorage.removeItem("coinrealmLoggedIn");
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
              className={`dashboard-nav-link ${label === "Budget" ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {label === "Budget" && <span className="active-dot" />}
            </Link>
          ))}
        </nav>

        <div className="sidebar-goal-card">
          <div className="sidebar-goal-icon"><Target size={21} /></div>
          <strong>Spend with purpose</strong>
          <p>Stay aware of your limits and keep your goals on track.</p>
          <Link to="/transactions">View transactions</Link>
        </div>

        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={18} /><span>Log out</span>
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
            <div className="user-avatar">{firstName.charAt(0).toUpperCase()}</div>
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
            <p>Set spending limits and see how your recorded expenses use your budget.</p>
          </div>
          <button className="dashboard-primary-button" onClick={openAddModal}>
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
              <span className="budget-main-icon"><Wallet size={21} /></span>
            </div>

            <form className="overall-budget-form" onSubmit={saveOverallBudget}>
              <label htmlFor="overall-budget">Set your total budget (₹)</label>
              <div className="overall-budget-input-row">
                <input
                  id="overall-budget"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="e.g. 25000"
                  value={overallInput}
                  onChange={(event) => setOverallInput(event.target.value)}
                />
                <button type="submit" className="dashboard-primary-button">
                  Save budget
                </button>
              </div>
            </form>

            {overallLimit > 0 ? (
              <>
                <div className="overall-budget-numbers">
                  <div><span>Spent</span><strong>{currency(totalSpent)}</strong></div>
                  <div><span>Remaining</span><strong className={overallRemaining < 0 ? "budget-over" : "budget-good"}>{currency(overallRemaining)}</strong></div>
                  <div><span>Limit</span><strong>{currency(overallLimit)}</strong></div>
                </div>
                <div className="budget-progress-track">
                  <div
                    className={`budget-progress-fill ${overallPercent >= 100 ? "over-limit" : overallPercent >= 80 ? "near-limit" : ""}`}
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
                <div className="budget-progress-caption">
                  <span>{Math.round((totalSpent / overallLimit) * 100)}% of budget used</span>
                  <span>{totalSpent > overallLimit ? "Limit exceeded" : "Keep it up"}</span>
                </div>
                {totalSpent > overallLimit && (
                  <div className="budget-alert danger"><AlertTriangle size={16} /> You have exceeded your overall budget by {currency(totalSpent - overallLimit)}.</div>
                )}
                {totalSpent <= overallLimit && overallPercent >= 80 && (
                  <div className="budget-alert warning"><AlertTriangle size={16} /> You have used at least 80% of your overall budget.</div>
                )}
                {overallPercent < 80 && (
                  <div className="budget-alert good"><CheckCircle2 size={16} /> Your spending is within the overall limit.</div>
                )}
              </>
            ) : (
              <div className="budget-empty-state">
                <CircleDollarSign size={25} />
                <span>Set an overall budget to start tracking your spending progress.</span>
              </div>
            )}
          </article>

          <article className="dashboard-panel budget-spent-card">
            <span className="eyebrow">RECORDED EXPENSES</span>
            <h3>{currency(totalSpent)}</h3>
            <p>Total expenses currently saved in your Transactions page.</p>
            <div className="spent-card-divider" />
            <div className="spent-card-stat">
              <span>Expense entries</span>
              <strong>{expenses.length}</strong>
            </div>
            <div className="spent-card-stat">
              <span>Category budgets</span>
              <strong>{(budgetSettings.categories || []).length}</strong>
            </div>
            <Link to="/transactions" className="budget-view-link">Manage transactions →</Link>
          </article>
        </section>

        <section className="dashboard-panel category-budget-panel">
          <div className="panel-heading">
            <div>
              <h3>Category budgets</h3>
              <p>Compare your spending against each category limit.</p>
            </div>
            <button className="budget-add-small" onClick={openAddModal}>
              <Plus size={16} /> Add budget
            </button>
          </div>

          {(budgetSettings.categories || []).length > 0 ? (
            <div className="category-budget-list">
              {budgetSettings.categories.map((item) => {
                const option = categoryOptions.find((entry) => entry.name === item.category);
                const Icon = option?.icon || CircleDollarSign;
                const spent = categorySpending[item.category] || 0;
                const remaining = item.limit - spent;
                const percent = Math.min((spent / item.limit) * 100, 100);
                const exceeded = spent > item.limit;

                return (
                  <article className="category-budget-item" key={item.id}>
                    <div className="category-budget-top">
                      <div className="category-budget-title">
                        <span className="category-budget-icon"><Icon size={18} /></span>
                        <div><strong>{item.category}</strong><span>{currency(spent)} spent of {currency(item.limit)}</span></div>
                      </div>
                      <div className="category-budget-actions">
                        <strong className={exceeded ? "budget-over" : "budget-good"}>{currency(remaining)} {remaining < 0 ? "over" : "left"}</strong>
                        <button onClick={() => openEditModal(item)} aria-label={`Edit ${item.category} budget`}><Pencil size={15} /></button>
                        <button onClick={() => deleteCategoryBudget(item.id)} aria-label={`Delete ${item.category} budget`}><Trash2 size={15} /></button>
                      </div>
                    </div>
                    <div className="budget-progress-track">
                      <div
                        className={`budget-progress-fill ${exceeded ? "over-limit" : percent >= 80 ? "near-limit" : ""}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="budget-progress-caption">
                      <span>{Math.round((spent / item.limit) * 100)}% used</span>
                      <span>{exceeded ? "Budget exceeded" : percent >= 80 ? "Near limit" : "Within budget"}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="category-budget-empty">
              <Wallet size={28} />
              <strong>No category budgets yet</strong>
              <p>Add a category limit, such as ₹3,000 for Food or ₹2,000 for Transport.</p>
              <button className="dashboard-primary-button" onClick={openAddModal}>
                <Plus size={17} /> Create your first budget
              </button>
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>CoinRealm · Personal finance workspace</span>
          <span>Budget calculations use manually recorded transactions.</span>
        </footer>
      </main>

      {modalOpen && (
        <div className="transaction-modal-backdrop" onClick={() => setModalOpen(false)}>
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
                <h2 id="category-budget-title">{editingId !== null ? "Edit category budget" : "Add category budget"}</h2>
              </div>
              <button className="modal-close" aria-label="Close" onClick={() => setModalOpen(false)}><X size={20} /></button>
            </div>

            <form className="transaction-form" onSubmit={saveCategoryBudget}>
              <label htmlFor="budget-category">Category</label>
              <select
                id="budget-category"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                disabled={editingId !== null}
              >
                {categoryOptions.map((item) => (
                  <option key={item.name} value={item.name}>{item.name}</option>
                ))}
              </select>

              <label htmlFor="category-budget-limit">Budget limit (₹)</label>
              <input
                id="category-budget-limit"
                type="number"
                min="1"
                step="0.01"
                placeholder="Enter category limit"
                value={form.limit}
                onChange={(event) => setForm({ ...form, limit: event.target.value })}
                required
              />

              <button type="submit" className="dashboard-primary-button modal-submit">
                {editingId !== null ? "Update budget" : "Save category budget"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
