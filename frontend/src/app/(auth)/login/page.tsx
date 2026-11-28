"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";

export default function LoginPage() {
  const router = useRouter();
  const { addToast } = useUIStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const res = await fetch("http://127.0.0.1:8000/api/v1/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || "Invalid email or password.");
      }

      localStorage.setItem("vellora_access_token", data.access);
      localStorage.setItem("vellora_refresh_token", data.refresh);
      addToast("Signed in successfully. Welcome back!");
      router.push("/account");
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl text-vellora-900 font-medium">Welcome Back</h1>
        <p className="text-xs text-vellora-500">Sign in to view your orders, address book, and wishlist.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 text-xs bg-vellora-50 p-8 border border-vellora-200">
        <div>
          <label className="block text-vellora-700 font-medium mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="customer@example.com"
            className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-vellora-700 font-medium">Password</label>
            <Link href="/forgot-password" className="text-vellora-400 hover:text-vellora-900 transition">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-vellora-900 text-white py-3.5 px-4 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-800 transition disabled:opacity-50"
        >
          {isLoading ? "Signing In..." : "Sign In"}
        </button>

        <div className="text-center pt-4 border-t border-vellora-200 text-vellora-600">
          <span>New to Vellora? </span>
          <Link href="/register" className="font-semibold text-vellora-900 hover:text-vellora-accent underline">
            Create an account
          </Link>
        </div>
      </form>
    </div>
  );
}
