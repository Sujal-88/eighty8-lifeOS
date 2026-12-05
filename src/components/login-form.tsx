"use client";
import { useState } from "react";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      window.location.reload();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen grid place-items-center px-5">
    <form onSubmit={submit} className="w-full max-w-sm space-y-7">
      <div><div className="text-xs tracking-[.28em] text-neutral-500">EIGHTY8 STUDIO</div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">LifeOS<span className="text-red-600">.</span></h1>
        <p className="mt-2 text-sm text-neutral-500">Own your time. Protect your focus. Build your future.</p></div>
      <div className="space-y-3">
        <input aria-label="Email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Owner email" className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 outline-none focus:border-neutral-500"/>
        <input aria-label="Password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 outline-none focus:border-neutral-500"/>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50">{busy ? "Signing in…" : "Sign in"}</button>
      </div>
    </form>
  </main>;
}
