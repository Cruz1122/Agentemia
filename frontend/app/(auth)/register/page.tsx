"use client";

/**
 * Página de registro.
 * Author: Camilo Cruz
 * Version: 0.1.0
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/lib/api/auth";
import { authLabels } from "@/labels";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileType, setProfileType] = useState<"student" | "teacher">("student");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validación básica
    if (!name || name.trim().length === 0) {
      setError("El nombre no puede estar vacío");
      return;
    }

    if (!email || !email.includes("@")) {
      setError("Email inválido");
      return;
    }

    if (!password || password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    setLoading(true);
    try {
      await register({ email, password, name, profile_type: profileType });
      router.push("/");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : authLabels.emailExists;
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>{authLabels.registerTitle}</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">{authLabels.nameLabel}</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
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
          <label htmlFor="profile_type">{authLabels.profileTypeLabel}</label>
          <select
            id="profile_type"
            value={profileType}
            onChange={(e) => setProfileType(e.target.value as "student" | "teacher")}
          >
            <option value="student">{authLabels.studentOption}</option>
            <option value="teacher">{authLabels.teacherOption}</option>
          </select>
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
          {loading ? authLabels.loading : authLabels.registerButton}
        </button>
      </form>
    </div>
  );
}
