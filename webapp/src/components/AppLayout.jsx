// src/components/AppLayout.jsx
import { useState } from "react";
import wordmark from "../assets/wordmark.svg";
import footerWordmark from "../assets/footer-wordmark.svg";

/** Shared page frame: mobile header, sidebar with account details, and footer. */
export default function AppLayout({ user, onLogout, children }) {
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy the user ID:", err);
    }
  };

  const shortName = user.displayName?.split(" ").slice(0, 2).join(" ") || "User";

  return (
    <div className="devices-page">
      {/* Mobile header */}
      <div className="mobile-header">
        <button
          className="sidebar-toggle"
          aria-label={sidebarOpen ? "Close menu" : "Open menu"}
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((open) => !open)}
        >
          ☰
        </button>
        <img src={wordmark} alt="Nodamic" className="mobile-logo" />
      </div>

      {/* Sidebar overlay for mobile */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "active" : ""}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-content">
          <div className="sidebar-header">
            <img src={wordmark} alt="Nodamic" className="sidebar-logo" />
          </div>

          <div className="welcome-message">Hi, {shortName}!</div>

          <div className="user-details">
            <div className="user-detail-item">
              <div className="user-detail-label">Your Email</div>
              <div className="user-email">{user.email}</div>
            </div>

            <div className="user-detail-item">
              <div className="user-detail-label">Your User ID</div>
              <button className="user-id" title="Copy your user ID" onClick={handleCopy}>
                {user.uid}
              </button>
              {copied && (
                <div className="copy-notification" role="status">
                  User ID copied to clipboard
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={onLogout}>
            Logout
          </button>

          <div className="sidebar-footer">
            <img src={footerWordmark} alt="A project by nodamic" />
          </div>
        </div>
      </div>

      <div className="main-content">{children}</div>
    </div>
  );
}
