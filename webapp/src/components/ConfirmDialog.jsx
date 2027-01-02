// src/components/ConfirmDialog.jsx
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import warnIcon from "../assets/weather-warn-icon.svg";

/** Small dialog for actions that need the user's OK. Escape or Cancel closes it. */
export default function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    cancelRef.current?.focus();
    return () => previousFocus?.focus?.();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return createPortal(
    <div className="confirm-overlay" onClick={onCancel}>
      <div
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-title" id="confirm-title">
          <img src={warnIcon} alt="" />
          {title}
        </div>
        <p className="confirm-text" id="confirm-text">
          {children}
        </p>
        <div className="action-row">
          <button type="button" className="action-button secondary" ref={cancelRef} onClick={onCancel}>
            CANCEL
          </button>
          <button type="button" className="action-button" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
