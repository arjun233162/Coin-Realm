
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ReceiptText,
  Wallet,
  Target,
  ChartNoAxesCombined,
  Calculator,
  Settings as SettingsIcon,
  LogOut,
  PiggyBank,
  UserRound,
  ShieldCheck,
  Bell,
  Save,
  RotateCcw,
} from "lucide-react";

import "../Dashboard.css";
import "../Settings.css";

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("coinrealmUser") || "{}");
  } catch {
    return {};
  }
};

const readPreferences = () => {
  try {
    return JSON.parse(
      localStorage.getItem("coinrealmPreferences") ||
      '{"budgetAlerts":true,"goalReminders":true}'
    );
  } catch {
    return {
      budgetAlerts: true,
      goalReminders: true,
    };
  }
};

const DEFAULT_PREFERENCES = {
  budgetAlerts: true,
  goalReminders: true,
};

export default function SettingsPage() {
  const navigate = useNavigate();
  const storedUser = readUser();

  const [profile, setProfile] = useState({
    name: storedUser.name || storedUser.fullName || "",
    email: storedUser.email || "",
    currency: localStorage.getItem("coinrealmCurrency") || "INR",
  });

  const [preferences, setPreferences] = useState(readPreferences);
  const [message, setMessage] = useState("");

  // Save profile settings in this browser
  const updateProfile = (event) => {
    event.preventDefault();

    const name = profile.name.trim();
    const email = profile.email.trim();

    if (!name || !email) {
      setMessage("Please enter your name and email.");
      return;
    }

    const currentUser = readUser();

    const updatedUser = {
      ...currentUser,
      name,
      fullName: name,
      email,
    };

    localStorage.setItem(
      "coinrealmUser",
      JSON.stringify(updatedUser)
    );

    localStorage.setItem(
      "coinrealmCurrency",
      profile.currency
    );

    setMessage("Profile settings saved in this browser.");
  };

  // Update notification preferences
  const updatePreference = (key) => {
    const updated = {
      ...preferences,
      [key]: !preferences[key],
    };

    setPreferences(updated);

    localStorage.setItem(
      "coinrealmPreferences",
      JSON.stringify(updated)
    );

    setMessage("Preferences updated successfully.");
  };

  // Restore default preferences
  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);

    localStorage.setItem(
      "coinrealmPreferences",
      JSON.stringify(DEFAULT_PREFERENCES)
    );

    setMessage("Preferences restored to defaults.");
  };

  // Logout and clear authentication information
  const logout = () => {
    localStorage.removeItem("coinrealmLoggedIn");
    localStorage.removeItem("coinrealmToken");
    localStorage.removeItem("coinrealmUser");

    navigate("/login");
  };

  return (
    <div className="dashboard-layout">

      {/* Sidebar */}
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

          <Link to="/calculator">
            <Calculator size={19} />
            Calculator
          </Link>

          <Link to="/settings" className="active">
            <SettingsIcon size={19} />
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

      {/* Main content */}
      <main className="dashboard-main">

        <header className="dashboard-topbar">

          <div>
            <span className="dashboard-eyebrow">
              MANAGE YOUR ACCOUNT
            </span>
            <h2>Settings</h2>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">
              {(profile.name || "U").charAt(0).toUpperCase()}
            </span>

            <span>{profile.name || "User"}</span>
          </div>

        </header>

        {/* Welcome section */}
        <section className="dashboard-welcome settings-welcome">

          <div>
            <p className="dashboard-eyebrow">
              YOUR ACCOUNT, YOUR CONTROL
            </p>

            <h1>Personalize Coin Realm.</h1>

            <p>
              Manage your profile and basic preferences.
            </p>
          </div>

        </section>

        {message && (
          <div
            className="settings-message"
            role="status"
          >
            {message}
          </div>
        )}

        {/* Profile information */}
        <section className="settings-card">

          <div className="settings-card-heading">

            <div className="settings-heading-icon">
              <UserRound />
            </div>

            <div>
              <h2>Profile information</h2>
              <p>
                Update the name and email displayed in your account.
              </p>
            </div>

          </div>

          <form onSubmit={updateProfile}>

            <div className="settings-fields">

              <label>
                Full name

                <input
                  required
                  maxLength="70"
                  value={profile.name}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter your name"
                />
              </label>

              <label>
                Email address

                <input
                  required
                  type="email"
                  value={profile.email}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      email: event.target.value,
                    })
                  }
                  placeholder="Enter your email"
                />
              </label>

              <label>
                Display currency

                <select
                  value={profile.currency}
                  onChange={(event) =>
                    setProfile({
                      ...profile,
                      currency: event.target.value,
                    })
                  }
                >
                  <option value="INR">
                    INR — Indian Rupee (₹)
                  </option>

                  <option value="USD">
                    USD — US Dollar ($)
                  </option>

                  <option value="EUR">
                    EUR — Euro (€)
                  </option>

                  <option value="GBP">
                    GBP — British Pound (£)
                  </option>
                </select>
              </label>

            </div>

            <div className="settings-actions">

              <button
                type="submit"
                className="settings-save-btn"
              >
                <Save size={17} />
                Save Profile
              </button>

            </div>

          </form>

        </section>

        {/* Preferences */}
        <section className="settings-card">

          <div className="settings-card-heading">

            <div className="settings-heading-icon">
              <Bell />
            </div>

            <div>
              <h2>Preferences</h2>
              <p>
                Choose which reminders you want Coin Realm to prepare
                for you.
              </p>
            </div>

          </div>

          <div className="settings-preference-row">

            <div>
              <strong>Budget alerts</strong>

              <p>
                Preference for alerts when spending approaches a
                budget limit.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="Budget alerts"
              aria-checked={!!preferences.budgetAlerts}
              className={`settings-switch ${
                preferences.budgetAlerts ? "on" : ""
              }`}
              onClick={() => updatePreference("budgetAlerts")}
            >
              <span />
            </button>

          </div>

          <div className="settings-preference-row">

            <div>
              <strong>Savings goal reminders</strong>

              <p>
                Preference for reminders to contribute towards your
                savings goals.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-label="Savings goal reminders"
              aria-checked={!!preferences.goalReminders}
              className={`settings-switch ${
                preferences.goalReminders ? "on" : ""
              }`}
              onClick={() => updatePreference("goalReminders")}
            >
              <span />
            </button>

          </div>

          <div className="settings-actions">

            <button
              type="button"
              className="settings-reset-btn"
              onClick={resetPreferences}
            >
              <RotateCcw size={16} />
              Restore defaults
            </button>

          </div>

        </section>

        {/* Privacy and storage */}
        <section className="settings-card settings-security-card">

          <div className="settings-card-heading">

            <div className="settings-heading-icon">
              <ShieldCheck />
            </div>

            <div>
              <h2>Privacy and storage</h2>
              <p>
                Understand where this version stores your information.
              </p>
            </div>

          </div>

          <div className="settings-info">

            <strong>Browser-based preferences</strong>

            <p>
              Profile display information and preferences are saved
              in this browser using localStorage. They are not synced
              to another device in this version.
            </p>

          </div>

          <div className="settings-info">

            <strong>Account security</strong>

            <p>
              Your login credentials are managed through the backend
              authentication system. Changing the email displayed in
              this page does not change your actual login email.
            </p>

          </div>

        </section>

        <p className="settings-footnote">
          Currency selection is currently saved as a preference.
          It does not automatically convert existing transaction amounts.
        </p>

      </main>

    </div>
  );
}
