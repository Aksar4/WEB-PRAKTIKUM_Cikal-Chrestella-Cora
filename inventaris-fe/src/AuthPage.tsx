import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";
import type { AuthResponse } from "./auth";
import "./auth.css";

interface AuthPageProps {
  onLogin: (data: AuthResponse) => void;
}

function AuthPage({ onLogin }: AuthPageProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = isRegister
        ? await api.register({ name, email, password })
        : await api.login({ email, password });

      onLogin(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-container">
      <section className="auth-card">
        <h1>Inventaris Toko</h1>
        <p className="auth-subtitle">
          {isRegister ? "Buat akun baru" : "Silakan masuk ke akun Anda"}
        </p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Nama
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading
              ? "Memproses..."
              : isRegister
                ? "Daftar"
                : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Login" : "Daftar sekarang"}
          </button>
        </p>
      </section>
    </main>
  );
}

export default AuthPage;
