"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";

export default function RegisterPage() {
  const router = useRouter();
  const { addToast } = useUIStore();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.passwordConfirm) {
      addToast("Passwords do not match.", "error");
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch("http://127.0.0.1:8000/api/v1/auth/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          password: formData.password,
          password_confirm: formData.passwordConfirm,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data?.error?.message || "Registration failed.";
        throw new Error(errorMsg);
      }

      if (data?.data?.tokens) {
        localStorage.setItem("vellora_access_token", data.data.tokens.access);
        localStorage.setItem("vellora_refresh_token", data.data.tokens.refresh);
      }

      addToast("Account created successfully! Welcome to Vellora.");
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
        <h1 className="font-serif text-3xl text-vellora-900 font-medium">Create an Account</h1>
        <p className="text-xs text-vellora-500">Join Vellora to enjoy seamless order tracking and tailored services.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs bg-vellora-50 p-8 border border-vellora-200">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-vellora-700 font-medium mb-1">First Name</label>
            <input
              type="text"
              name="firstName"
              required
              value={formData.firstName}
              onChange={handleChange}
              className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
            />
          </div>
          <div>
            <label className="block text-vellora-700 font-medium mb-1">Last Name</label>
            <input
              type="text"
              name="lastName"
              required
              value={formData.lastName}
              onChange={handleChange}
              className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-vellora-700 font-medium mb-1">Email Address</label>
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
          />
        </div>

        <div>
          <label className="block text-vellora-700 font-medium mb-1">Password</label>
          <input
            type="password"
            name="password"
            required
            minLength={8}
            value={formData.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
          />
        </div>

        <div>
          <label className="block text-vellora-700 font-medium mb-1">Confirm Password</label>
          <input
            type="password"
            name="passwordConfirm"
            required
            value={formData.passwordConfirm}
            onChange={handleChange}
            className="w-full bg-white border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-vellora-900 text-white py-3.5 px-4 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-800 transition disabled:opacity-50 mt-2"
        >
          {isLoading ? "Creating Account..." : "Register"}
        </button>

        <div className="text-center pt-4 border-t border-vellora-200 text-vellora-600">
          <span>Already registered? </span>
          <Link href="/login" className="font-semibold text-vellora-900 hover:text-vellora-accent underline">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}
