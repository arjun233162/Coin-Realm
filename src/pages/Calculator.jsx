
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ReceiptText,
  Wallet,
  Target,
  ChartNoAxesCombined,
  Calculator as CalculatorIcon,
  Settings,
  LogOut,
  PiggyBank,
  Delete,
  Equal,
  CalendarDays,
} from "lucide-react";

import "../Dashboard.css";
import "../Calculator.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export default function CalculatorPage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("basic");
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const [target, setTarget] = useState("50000");
  const [saved, setSaved] = useState("10000");
  const [months, setMonths] = useState("10");
  const [rate, setRate] = useState("0");

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("coinrealmUser") || "{}");
    } catch {
      return {};
    }
  })();

  const userName = user?.name || user?.fullName || "User";

  // Savings planner calculations
  const planner = useMemo(() => {
    const targetAmount = Number(target);
    const savedAmount = Number(saved);
    const monthCount = Number(months);
    const annualRate = Number(rate);

    if (
      ![targetAmount, savedAmount, monthCount, annualRate].every(
        Number.isFinite
      ) ||
      targetAmount <= 0 ||
      savedAmount < 0 ||
      monthCount <= 0 ||
      annualRate < 0 ||
      annualRate > 100
    ) {
      return { valid: false };
    }

    const gap = Math.max(0, targetAmount - savedAmount);
    const monthlyRate = annualRate / 100 / 12;

    let monthly = gap / monthCount;

    if (monthlyRate > 0 && gap > 0) {
      monthly =
        (gap * monthlyRate) /
        (Math.pow(1 + monthlyRate, monthCount) - 1);
    }

    return {
      valid: true,
      gap,
      monthly,
      weekly: monthly * 12 / 52,
      daily: monthly * 12 / 365,
      progress: Math.min(100, (savedAmount / targetAmount) * 100),
      completed: savedAmount >= targetAmount,
    };
  }, [target, saved, months, rate]);

  // Clear calculator
  const clear = () => {
    setDisplay("0");
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  // Enter a number
  const inputDigit = (digit) => {
    if (display === "Error") {
      setDisplay(digit);
      setWaitingForOperand(false);
      return;
    }

    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(
        display === "0"
          ? digit
          : display.length < 14
            ? display + digit
            : display
      );
    }
  };

  // Enter decimal
  const inputDecimal = () => {
    if (display === "Error") {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

  // Perform mathematical operation
  const calculate = (left, right, op) => {
    switch (op) {
      case "+":
        return left + right;
      case "−":
        return left - right;
      case "×":
        return left * right;
      case "÷":
        return right === 0 ? null : left / right;
      default:
        return right;
    }
  };

  // Select operator
  const chooseOperator = (nextOperator) => {
    if (display === "Error") return;

    const inputValue = Number(display);

    if (operator && !waitingForOperand) {
      const result = calculate(
        storedValue,
        inputValue,
        operator
      );

      if (result === null || !Number.isFinite(result)) {
        setDisplay("Error");
        setStoredValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }

      setDisplay(String(Number(result.toPrecision(12))));
      setStoredValue(result);
    } else {
      setStoredValue(inputValue);
    }

    setOperator(nextOperator);
    setWaitingForOperand(true);
  };

  // Calculate final result
  const performEquals = () => {
    if (!operator || storedValue === null || display === "Error") {
      return;
    }

    const result = calculate(
      storedValue,
      Number(display),
      operator
    );

    if (result === null || !Number.isFinite(result)) {
      setDisplay("Error");
    } else {
      setDisplay(String(Number(result.toPrecision(12))));
    }

    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  // Percentage
  const percent = () => {
    if (display === "Error") return;

    const value = Number(display);

    if (Number.isFinite(value)) {
      setDisplay(String(value / 100));
      setWaitingForOperand(false);
    }
  };

  // Backspace
  const backspace = () => {
    if (waitingForOperand || display === "Error") {
      return clear();
    }

    setDisplay(
      display.length > 1
        ? display.slice(0, -1)
        : "0"
    );
  };

  // Logout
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
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/transactions">
            <ReceiptText size={19} />
            Transactions
          </Link>

          <Link to="/budget">
            <Wallet size={19} />
            Budget
          </Link>

          <Link to="/goals">
            <Target size={19} />
            Savings Goals
          </Link>

          <Link to="/analytics">
            <ChartNoAxesCombined size={19} />
            Analytics
          </Link>

          <Link to="/calculator" className="active">
            <CalculatorIcon size={19} />
            Calculator
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            Settings
          </Link>

        </nav>

        <button
          className="dashboard-logout"
          onClick={logout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-topbar">

          <div>
            <span className="dashboard-eyebrow">
              PLAN WITH CONFIDENCE
            </span>
            <h2>Financial Calculator</h2>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </span>
            <span>{userName}</span>
          </div>

        </header>

        <section className="dashboard-welcome calculator-welcome">

          <div>
            <p className="dashboard-eyebrow">
              SMARTER MONEY DECISIONS
            </p>

            <h1>Calculate before you commit.</h1>

            <p>
              Use the basic calculator or estimate the regular savings
              needed to reach a target.
            </p>
          </div>

        </section>

        {/* Calculator tabs */}
        <div
          className="calculator-tabs"
          role="tablist"
          aria-label="Calculator modes"
        >

          <button
            className={mode === "basic" ? "selected" : ""}
            onClick={() => setMode("basic")}
          >
            <CalculatorIcon size={17} />
            Basic Calculator
          </button>

          <button
            className={mode === "savings" ? "selected" : ""}
            onClick={() => setMode("savings")}
          >
            <PiggyBank size={17} />
            Savings Planner
          </button>

        </div>

        {mode === "basic" ? (

          <section className="calculator-card basic-calculator">

            <div className="calculator-card-heading">
              <div>
                <h2>Basic calculator</h2>
                <p>Perform everyday calculations.</p>
              </div>
              <CalculatorIcon />
            </div>

            <div className="calculator-display">
              <span>
                {operator && storedValue !== null
                  ? `${storedValue} ${operator}`
                  : " "}
              </span>

              <strong>{display}</strong>
            </div>

            <div className="calculator-keys">

              <button className="utility-key" onClick={clear}>
                AC
              </button>

              <button
                className="utility-key"
                onClick={backspace}
                aria-label="Backspace"
              >
                <Delete size={19} />
              </button>

              <button className="utility-key" onClick={percent}>
                %
              </button>

              <button
                className="operator-key"
                onClick={() => chooseOperator("÷")}
              >
                ÷
              </button>

              {["7", "8", "9"].map((digit) => (
                <button
                  key={digit}
                  onClick={() => inputDigit(digit)}
                >
                  {digit}
                </button>
              ))}

              <button
                className="operator-key"
                onClick={() => chooseOperator("×")}
              >
                ×
              </button>

              {["4", "5", "6"].map((digit) => (
                <button
                  key={digit}
                  onClick={() => inputDigit(digit)}
                >
                  {digit}
                </button>
              ))}

              <button
                className="operator-key"
                onClick={() => chooseOperator("−")}
              >
                −
              </button>

              {["1", "2", "3"].map((digit) => (
                <button
                  key={digit}
                  onClick={() => inputDigit(digit)}
                >
                  {digit}
                </button>
              ))}

              <button
                className="operator-key"
                onClick={() => chooseOperator("+")}
              >
                +
              </button>

              <button
                className="zero-key"
                onClick={() => inputDigit("0")}
              >
                0
              </button>

              <button onClick={inputDecimal}>.</button>

              <button
                className="equals-key"
                onClick={performEquals}
              >
                <Equal size={20} />
              </button>

            </div>

            <p className="calculator-hint">
              Tip: Use AC to clear the calculation. Division by zero
              displays an error.
            </p>

          </section>

        ) : (

          <section className="calculator-card savings-planner">

            <div className="calculator-card-heading">
              <div>
                <h2>Savings goal planner</h2>
                <p>Estimate how much to set aside regularly.</p>
              </div>
              <CalendarDays />
            </div>

            <div className="planner-content">

              <div className="planner-fields">

                <label>
                  Target amount (₹)
                  <input
                    type="number"
                    min="1"
                    value={target}
                    onChange={(event) =>
                      setTarget(event.target.value)
                    }
                  />
                </label>

                <label>
                  Already saved (₹)
                  <input
                    type="number"
                    min="0"
                    value={saved}
                    onChange={(event) =>
                      setSaved(event.target.value)
                    }
                  />
                </label>

                <label>
                  Time to save (months)
                  <input
                    type="number"
                    min="1"
                    value={months}
                    onChange={(event) =>
                      setMonths(event.target.value)
                    }
                  />
                </label>

                <label>
                  Expected annual return (%)
                  <span className="planner-optional">
                    optional
                  </span>

                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={rate}
                    onChange={(event) =>
                      setRate(event.target.value)
                    }
                  />
                </label>

                <p className="calculator-hint">
                  Assumes contributions are made at the end of each
                  month. Return is an estimate, not a guarantee.
                </p>

              </div>

              <div className="planner-results">

                {!planner.valid ? (

                  <div className="planner-invalid">
                    Enter a valid positive target and duration.
                    Savings and return must be non-negative, and
                    annual return cannot exceed 100%.
                  </div>

                ) : (

                  <>

                    <div className="planner-result-main">

                      <span>
                        {planner.completed
                          ? "Target achieved"
                          : "Suggested monthly saving"}
                      </span>

                      <strong>
                        {planner.completed
                          ? money(0)
                          : money(planner.monthly)}
                      </strong>

                      <small>
                        {planner.completed
                          ? "You have already reached this target."
                          : "Estimated amount to save each month"}
                      </small>

                    </div>

                    <div className="planner-progress">

                      <div>
                        <span>Current progress</span>
                        <strong>
                          {planner.progress.toFixed(1)}%
                        </strong>
                      </div>

                      <div className="planner-progress-track">
                        <div
                          style={{
                            width: `${planner.progress}%`,
                          }}
                        />
                      </div>

                    </div>

                    <div className="planner-result-grid">

                      <div>
                        <span>Remaining target</span>
                        <strong>{money(planner.gap)}</strong>
                      </div>

                      <div>
                        <span>Weekly estimate</span>
                        <strong>
                          {money(
                            planner.completed ? 0 : planner.weekly
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>Daily estimate</span>
                        <strong>
                          {money(
                            planner.completed ? 0 : planner.daily
                          )}
                        </strong>
                      </div>

                    </div>

                  </>

                )}

              </div>

            </div>

          </section>

        )}

        <p className="calculator-disclaimer">
          The calculator provides estimates for planning purposes.
          It does not move money, create transactions, or connect
          to a bank account.
        </p>

      </main>

    </div>
  );
}
