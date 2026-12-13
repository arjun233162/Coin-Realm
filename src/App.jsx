
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budget from "./pages/Budget";
import Goals from "./pages/Goals";
import Analytics from "./pages/Analytics";
import CalculatorPage from "./pages/Calculator";
import SettingsPage from "./pages/Settings";
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";
import {
  ArrowRight,
  Wallet,
  Target,
  ChartNoAxesCombined,
  ShieldCheck,
  Menu,
  X,
  TrendingUp,
  Sparkles,
} from "lucide-react";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import "./App.css";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const features = [
    {
      icon: Wallet,
      title: "Track your expenses",
      description:
        "Keep track of your spending and understand where your money goes.",
    },
    {
      icon: Target,
      title: "Reach your goals",
      description:
        "Set savings goals and turn your financial dreams into achievable plans.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Understand your money",
      description:
        "Explore your financial habits with clear summaries and visual insights.",
    },
  ];

  return (
    <div className="site-shell">
      <header className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">
            <Wallet size={23} />
          </span>
          <span>
            Coin<span className="brand-accent">Realm</span>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>

          <div className="nav-actions">
            <a className="login-link" href="/login">Log in</a>
            <a className="button button-small" href="/signup">
              Get Started <ArrowRight size={16} />
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              YOUR MONEY, YOUR FUTURE
            </div>

            <h1>
              Make your money
              <br />
              work <span className="gradient-text">for you.</span>
            </h1>

            <p className="hero-description">
              Take control of your expenses, build better saving habits,
              and turn your financial goals into reality — all in one place.
            </p>

            <div className="hero-actions">
              <a className="button" href="/signup">
                Start Your Journey <ArrowRight size={18} />
              </a>
              <a className="secondary-button" href="#features">
                Explore Features
              </a>
            </div>

            <div className="trust-note">
              <ShieldCheck size={17} />
              Simple, organized and built around your goals
            </div>
          </div>

          <div className="hero-visual">
            <div className="ambient-glow" />
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="preview-card balance-card">
              <div className="preview-top">
                <span className="muted">Your savings journey</span>
                <span className="preview-icon"><Wallet size={18} /></span>
              </div>

              <div className="balance-label">Monthly savings target</div>
              <div className="balance-value">₹10,000</div>

              <div className="progress-info">
                <span>Progress</span>
                <strong>68%</strong>
              </div>

              <div className="progress-track">
                <div className="progress-fill" />
              </div>

              <div className="progress-caption">
                <span>₹6,800 saved</span>
                <span>₹3,200 to go</span>
              </div>
            </div>

            <div className="floating-card spending-card">
              <span className="floating-icon"><TrendingUp size={18} /></span>
              <div>
                <span className="muted">Saving consistently</span>
                <strong>One step at a time</strong>
              </div>
            </div>

            <div className="floating-card goal-card">
              <div className="goal-symbol"><Target size={20} /></div>
              <div>
                <span className="muted">Your next goal</span>
                <strong>Dream it. Save for it.</strong>
              </div>
            </div>

            <div className="visual-decoration decoration-one" />
            <div className="visual-decoration decoration-two" />
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="eyebrow">EVERYTHING IN ONE PLACE</span>
            <h2>
              Your finances, <span className="gradient-text">simplified.</span>
            </h2>
            <p>
              Small steps today can create a stronger financial future tomorrow.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="feature-card" key={feature.title}>
                  <div className="feature-icon"><Icon size={24} /></div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <a href="/signup" className="feature-link">
                    Get started <ArrowRight size={16} />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-mark"><Wallet size={32} /></div>
          <div>
            <span className="eyebrow">ABOUT COINREALM</span>
            <h2>Better habits. Clearer goals. More confidence.</h2>
            <p>
              CoinRealm helps you record expenses, plan budgets,
              and work towards the things that matter to you.
            </p>
          </div>
          <a className="button" href="/signup">
            Join CoinRealm <ArrowRight size={17} />
          </a>
        </section>
      </main>

      <footer className="footer" id="contact">
        <a href="#home" className="brand">
          <span className="brand-icon"><Wallet size={20} /></span>
          <span>Coin<span className="brand-accent">Realm</span></span>
        </a>
        <p>Build better money habits, one day at a time.</p>
        <span className="footer-copy">
          © {new Date().getFullYear()} CoinRealm. All rights reserved.
        </span>
      </footer>
    </div>
  );
}



export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
