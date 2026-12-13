
import { Wallet, ShieldCheck, Target, TrendingUp } from "lucide-react";
import "../Auth.css";

export default function AuthLayout({ children, mode }) {
  return (
    <div className="auth-page">
      <aside className="auth-art">
        <a href="/" className="brand auth-brand">
          <span className="brand-icon"><Wallet size={22} /></span>
          <span>Coin<span className="brand-accent">Realm</span></span>
        </a>

        <div className="mountain-scene">
          <div className="moon" />
          <div className="mountain mountain-back" />
          <div className="mountain mountain-middle" />
          <div className="mountain mountain-front" />
          <div className="mountain-glow" />
        </div>

        <div className="art-copy">
          <span className="eyebrow">YOUR FINANCIAL JOURNEY</span>
          <h1>
            Small steps.
            <br />
            <span className="gradient-text">Big possibilities.</span>
          </h1>
          <p>
            Build better money habits, stay focused on your goals,
            and make every rupee count.
          </p>

          <div className="auth-benefits">
            <span><ShieldCheck size={17} /> Your goals, organized</span>
            <span><Target size={17} /> Progress you can see</span>
            <span><TrendingUp size={17} /> Smarter money habits</span>
          </div>
        </div>
      </aside>

      <main className="auth-form-area">
        <div className="auth-form-wrap">
          <a href="/" className="auth-mobile-brand brand">
            <span className="brand-icon"><Wallet size={22} /></span>
            <span>Coin<span className="brand-accent">Realm</span></span>
          </a>

          {children}

          <p className="auth-legal">
            By continuing, you agree to use CoinRealm responsibly.
            <br />
            Your financial journey starts here.
          </p>
        </div>
      </main>
    </div>
  );
}
