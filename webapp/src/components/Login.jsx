// src/components/Login.jsx
import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../services/firebase";
import logomark from "../assets/logomark.svg";
import footerWordmark from "../assets/footer-wordmark.svg";

// The user closed the popup or clicked twice: not worth an error message
const IGNORED_ERRORS = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

// App listens for the login itself, so nothing has to be passed back from here
function Login() {
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      if (IGNORED_ERRORS.includes(err.code)) return;
      console.error("Login error:", err);
      setError(
        err.code === "auth/popup-blocked"
          ? "Your browser blocked the login window. Allow popups and try again."
          : "We couldn't log you in. Check your connection and try again."
      );
    }
  };

  return (
    <div className="login-container">
      <div className="logo-container">
        <div className="logo">
          <img src={logomark} alt="Nodamic Logo" />
        </div>
      </div>

      <div className="welcome-text">
        <h1 className="welcome-title">Yooo, welcome back to Nodamic!</h1>
        <p className="welcome-subtitle">Let's get you plugged in.</p>
      </div>

      <button className="login-button" onClick={handleLogin}>
        Continue with Google
      </button>

      {error && (
        <div className="login-error" role="alert">
          {error}
        </div>
      )}

      <div className="privacy-text">
        We use Google's secure login
        <br />
        so you don't have to remember another password.
      </div>

      <div className="footer-text">
        <img src={footerWordmark} alt="A project by nodamic" />
      </div>
    </div>
  );
}

export default Login;
