"use client";

/**
 * Página de login.
 * Author: Camilo Cruz
 * Version: 0.1.0
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api/auth";
import { authLabels } from "@/labels";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validación básica
    if (!email || !email.includes("@")) {
      setError("Email inválido");
      return;
    }

    if (!password || password.length === 0) {
      setError("La contraseña no puede estar vacía");
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      router.push("/");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : authLabels.invalidCredentials;
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>{authLabels.loginTitle}</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">{authLabels.emailLabel}</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">{authLabels.passwordLabel}</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <div>{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? authLabels.loading : authLabels.loginButton}
        </button>
      </form>
    </div>
  );
}
