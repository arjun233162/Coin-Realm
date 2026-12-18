
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, ReceiptText, Wallet, Target, ChartNoAxesCombined,
  Calculator, Settings, LogOut, Plus, Trash2, Pencil, X, PiggyBank,
  CalendarDays, CheckCircle2, TrendingUp
} from "lucide-react";
import "../Dashboard.css";
import "../Goals.css";

const API_URL = "http://localhost:5000/api/savings-goals";

const readJSON = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const todayString = () => new Date().toISOString().slice(0, 10);

export default function Goals() {
  const navigate = useNavigate();

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    target: "",
    saved: "",
    deadline: "",
    description: "",
  });

  const user = readJSON("coinrealmUser", {});
  const userName = user?.name || user?.fullName || "User";

  // Load goals from backend
  const loadGoals = async () => {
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
        throw new Error(data.message || "Could not load savings goals.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Unexpected response from the savings goals API.");
      }

      setGoals(
        data.map((item) => ({
          id: item.goal_id,
          name: item.goal_name,
          target: Number(item.target_amount),
          saved: Number(item.saved_amount),
          deadline: item.target_date
            ? String(item.target_date).slice(0, 10)
            : "",
          description: item.description || "",
        }))
      );
    } catch (error) {
      setApiError(error.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadGoals();
  }, []);

  const totalTarget = useMemo(
    () => goals.reduce((sum, goal) => sum + Number(goal.target || 0), 0),
    [goals]
  );

  const totalSaved = useMemo(
    () => goals.reduce((sum, goal) => sum + Number(goal.saved || 0), 0),
    [goals]
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: "",
      target: "",
      saved: "",
      deadline: "",
      description: "",
    });
    setShowModal(true);
  };

  const openEdit = (goal) => {
    setEditingId(goal.id);

    setForm({
      name: goal.name || "",
      target: String(goal.target ?? ""),
      saved: String(goal.saved ?? ""),
      deadline: goal.deadline || "",
      description: goal.description || "",
    });

    setShowModal(true);
  };

  // Create or update goal
  const saveGoal = async (event) => {
    event.preventDefault();

    const target = Number(form.target);
    const saved = Number(form.saved || 0);

    if (
      !form.name.trim() ||
      !Number.isFinite(target) ||
      target <= 0 ||
      !Number.isFinite(saved) ||
      saved < 0 ||
      saved > target
    ) {
      window.alert(
        "Enter a goal name, a valid target, and savings between 0 and the target amount."
      );
      return;
    }

    const token = localStorage.getItem("coinrealmToken");

    if (!token) {
      window.alert("Please log in again.");
      return;
    }

    const goalData = {
      goal_name: form.name.trim(),
      target_amount: target,
      saved_amount: saved,
      target_date: form.deadline || null,
      description: form.description.trim(),
    };

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(goalData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not save the savings goal.");
      }

      setShowModal(false);
      setEditingId(null);
      await loadGoals();
    } catch (error) {
      window.alert(error.message || "Could not connect to the server.");
    }
  };

  // Delete goal
  const deleteGoal = async (id) => {
    if (!window.confirm("Delete this savings goal?")) return;

    const token = localStorage.getItem("coinrealmToken");

    if (!token) {
      window.alert("Please log in again.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not delete the savings goal.");
      }

      await loadGoals();
    } catch (error) {
      window.alert(error.message || "Could not connect to the server.");
    }
  };

  // Add savings contribution
  const addContribution = async (goal) => {
    const remaining = Math.max(
      0,
      Number(goal.target) - Number(goal.saved)
    );

    const raw = window.prompt(
      `How much would you like to add to "${goal.name}"? Remaining: ${money(remaining)}`
    );

    if (raw === null) return;

    const amount = Number(raw);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > remaining
    ) {
      window.alert(
        "Enter a positive amount that does not exceed the remaining target."
      );
      return;
    }

    const token = localStorage.getItem("coinrealmToken");

    if (!token) {
      window.alert("Please log in again.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${goal.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          goal_name: goal.name,
          target_amount: Number(goal.target),
          saved_amount: Number(goal.saved) + amount,
          target_date: goal.deadline || null,
          description: goal.description || "",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not update your savings.");
      }

      await loadGoals();
    } catch (error) {
      window.alert(error.message || "Could not connect to the server.");
    }
  };

  const getDeadlineText = (deadline) => {
    if (!deadline) return "No deadline";

    const days = Math.ceil(
      (
        new Date(`${deadline}T00:00:00`) -
        new Date(`${todayString()}T00:00:00`)
      ) / 86400000
    );

    if (days < 0) return "Deadline passed";
    if (days === 0) return "Due today";

    return `${days} day${days === 1 ? "" : "s"} left`;
  };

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
          <Link to="/goals" className="active">
            <Target size={19} />Savings Goals
          </Link>
          <Link to="/analytics">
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
            <span className="dashboard-eyebrow">YOUR FINANCIAL PLAN</span>
            <h2>Savings Goals</h2>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </span>
            <span>{userName}</span>
          </div>
        </header>

        <section className="dashboard-welcome goals-welcome">
          <div>
            <p className="dashboard-eyebrow">
              SMALL STEPS, BIG ACHIEVEMENTS
            </p>
            <h1>Make your plans happen.</h1>
            <p>
              Set a target, track your contributions, and see how close you
              are to your goals.
            </p>
          </div>

          <button className="goals-primary-btn" onClick={openAdd}>
            <Plus size={18} /> Create New Goal
          </button>
        </section>

        <section className="summary-grid goals-summary">
          <article className="summary-card">
            <div className="goals-summary-icon"><Target /></div>
            <p>Total Goals</p>
            <h2>{goals.length}</h2>
            <span>Active savings targets</span>
          </article>

          <article className="summary-card">
            <div className="goals-summary-icon"><PiggyBank /></div>
            <p>Total Saved</p>
            <h2>{money(totalSaved)}</h2>
            <span>Across all your goals</span>
          </article>

          <article className="summary-card">
            <div className="goals-summary-icon"><TrendingUp /></div>
            <p>Total Target</p>
            <h2>{money(totalTarget)}</h2>
            <span>Combined goal amount</span>
          </article>

          <article className="summary-card">
            <div className="goals-summary-icon"><CheckCircle2 /></div>
            <p>Completed</p>
            <h2>
              {goals.filter(
                (goal) => Number(goal.saved) >= Number(goal.target)
              ).length}
            </h2>
            <span>Goals achieved</span>
          </article>
        </section>

        <section className="dashboard-panel goals-panel">
          <div className="goals-section-heading">
            <div>
              <h2>Your goals</h2>
              <p>Track progress and add money as you save.</p>
            </div>
          </div>

          {apiError && (
            <p role="alert" className="goals-note">
              {apiError}
            </p>
          )}

          {loading ? (
            <div className="goals-empty">
              <p>Loading your savings goals...</p>
            </div>
          ) : goals.length === 0 ? (
            <div className="goals-empty">
              <div className="goals-empty-icon">
                <Target size={32} />
              </div>
              <h3>No savings goals yet</h3>
              <p>
                Create your first goal, such as a laptop, trip, emergency
                fund, or new vehicle.
              </p>
              <button className="goals-primary-btn" onClick={openAdd}>
                <Plus size={18} /> Create your first goal
              </button>
            </div>
          ) : (
            <div className="goals-grid">
              {goals.map((goal) => {
                const target = Number(goal.target) || 0;
                const saved = Number(goal.saved) || 0;
                const percent = target
                  ? Math.min(100, (saved / target) * 100)
                  : 0;
                const completed = saved >= target;

                return (
                  <article className="goal-card" key={goal.id}>
                    <div className="goal-card-top">
                      <div className="goal-card-icon">
                        <PiggyBank size={22} />
                      </div>

                      <div className="goal-card-actions">
                        <button
                          aria-label="Edit goal"
                          onClick={() => openEdit(goal)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          aria-label="Delete goal"
                          onClick={() => deleteGoal(goal.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <h3>{goal.name}</h3>

                    {goal.description && (
                      <p className="goal-description">
                        {goal.description}
                      </p>
                    )}

                    <div className="goal-amount-row">
                      <span>Saved</span>
                      <strong>{money(saved)}</strong>
                    </div>

                    <div className="goal-amount-row goal-target-row">
                      <span>Target</span>
                      <strong>{money(target)}</strong>
                    </div>

                    <div className="goal-progress-track">
                      <div
                        className="goal-progress-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="goal-progress-meta">
                      <strong>{percent.toFixed(0)}%</strong>
                      <span>{money(Math.max(0, target - saved))} left</span>
                    </div>

                    <div className="goal-deadline">
                      <CalendarDays size={15} />
                      {getDeadlineText(goal.deadline)}
                    </div>

                    <button
                      className={
                        completed
                          ? "goal-contribute-btn completed"
                          : "goal-contribute-btn"
                      }
                      disabled={completed}
                      onClick={() => addContribution(goal)}
                    >
                      {completed ? (
                        <>
                          <CheckCircle2 size={17} /> Goal Completed
                        </>
                      ) : (
                        <>
                          <Plus size={17} /> Add Savings
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <p className="goals-note">
          Note: Savings contributions are tracked inside each goal. They do
          not automatically deduct money from your transaction balance.
        </p>
      </main>

      {showModal && (
        <div
          className="goals-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <form className="goals-modal" onSubmit={saveGoal}>
            <div className="goals-modal-heading">
              <div>
                <span className="dashboard-eyebrow">
                  {editingId ? "UPDATE YOUR PLAN" : "START SAVING"}
                </span>
                <h2>
                  {editingId
                    ? "Edit savings goal"
                    : "Create a savings goal"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                <X />
              </button>
            </div>

            <label>
              Goal name
              <input
                required
                maxLength="60"
                placeholder="e.g. New laptop"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <div className="goals-form-row">
              <label>
                Target amount (₹)
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  placeholder="50000"
                  value={form.target}
                  onChange={(e) =>
                    setForm({ ...form, target: e.target.value })
                  }
                />
              </label>

              <label>
                Already saved (₹)
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={form.saved}
                  onChange={(e) =>
                    setForm({ ...form, saved: e.target.value })
                  }
                />
              </label>
            </div>

            <label>
              Target date (optional)
              <input
                type="date"
                min={todayString()}
                value={form.deadline}
                onChange={(e) =>
                  setForm({ ...form, deadline: e.target.value })
                }
              />
            </label>

            <label>
              Description (optional)
              <textarea
                rows="3"
                maxLength="180"
                placeholder="Why are you saving for this?"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>

            <div className="goals-modal-footer">
              <button
                type="button"
                className="goals-cancel-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="goals-primary-btn">
                {editingId ? "Save Changes" : "Create Goal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
