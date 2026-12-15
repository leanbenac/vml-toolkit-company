"use client";

import React, { useState, useSyncExternalStore } from "react";
import { BRAND } from "@/lib/brand";
import styles from "./PasswordGate.module.css";

const GATE_KEY = "vml-tools-auth";
const emptySubscribe = () => () => {};

export const PasswordGate = ({ children }: { children: React.ReactNode }) => {
  const storedAuth = useSyncExternalStore(
    emptySubscribe,
    () => sessionStorage.getItem(GATE_KEY) === "true",
    () => null
  );
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  const loading = storedAuth === null;
  const isAuthorized = authenticated || storedAuth === true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);

    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      sessionStorage.setItem(GATE_KEY, "true");
      setAuthenticated(true);
    } else {
      setError(true);
      setPassword("");
    }
  };

  if (loading) {
    return (
      <div className={styles.gate}>
        <div className={styles.loader} />
      </div>
    );
  }

  if (isAuthorized) {
    return <>{children}</>;
  }

  return (
    <div className={styles.gate}>
      <div className={styles.glow} />
      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={styles.logoSection}>
          <h1 className={styles.logo}>
            <span className="accent-gradient">{BRAND.nameAccent}</span>
            <span className="text-gradient">{BRAND.nameSecondary}</span>
          </h1>
          <p className={styles.tagline}>{BRAND.tagline}</p>
        </div>

        <div className={styles.inputGroup}>
          <div className={styles.inputWrapper}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Contraseña de acceso"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              className={`${styles.input} ${error ? styles.inputError : ""}`}
              autoFocus
            />
            <button
              type="button"
              className={styles.togglePasswordBtn}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {error && (
            <p className={styles.errorMsg}>Contraseña incorrecta</p>
          )}
        </div>

        <button type="submit" className={styles.submitBtn}>
          Acceder
        </button>

        <p className={styles.hint}>
          Pedile la contraseña a tu team leader 🔑
          {process.env.NODE_ENV === "development" && (
            <span style={{ display: "block", marginTop: "8px", color: "rgba(255, 255, 255, 0.6)", fontSize: "0.8rem" }}>
              (Desarrollo local: podés usar <strong>vml2026</strong>)
            </span>
          )}
        </p>
      </form>
    </div>
  );
};
