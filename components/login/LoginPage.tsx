"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Cookies from "universal-cookie";
import api from "@/utils/axiosApi";
import { useUser } from "@/context/UserContext";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("SUPER_ADMIN");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const router = useRouter();
  const cookies = new Cookies();
  const { setUser, user: ctxUser } = useUser();

  // If user is already authenticated (has auth cookie and user data),
  // redirect away from the login page to the dashboard.
  useEffect(() => {
    try {
      const token = cookies.get("authToken");
      if (token && ctxUser) {
        router.replace("/dashboard");
      }
    } catch (err) {
      // ignore any cookie-read errors; don't block the UI
      /* no-op */
    }
    // run on mount and when ctxUser changes
  }, [ctxUser]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    setErrors({ ...newErrors, general: undefined });
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({ general: undefined });
    if (validateForm() && !loading) {
      setLoading(true);
      try {
        const response = await api.post("/auth/login", {
          email,
          password,
          role,
        });
        const { accessToken, refreshToken, user } = response.data;
        if (user.role === "PARENT") {
          setErrors({ general: "Parents must login through the mobile app." });
        } else {
          cookies.set("authToken", accessToken, {
            path: "/",
            maxAge: 24 * 60 * 60, // 24 hours
            sameSite: "strict",
          });
          cookies.set("refreshToken", refreshToken, {
            path: "/",
            maxAge: 7 * 24 * 60 * 60, // 7 days
            sameSite: "strict",
          });
          // persist user in context (context will persist to cookie)
          try {
            setUser(user);
          } catch (err) {
            // fallback: still set cookie in case context persistence fails
            cookies.set("user", JSON.stringify(user), {
              path: "/",
              maxAge: 7 * 24 * 60 * 60,
              sameSite: "strict",
            });
          }
          router.push("/dashboard");
        }
      } catch (error: unknown) {
        if (
          error &&
          typeof error === 'object' &&
          'response' in error &&
          error.response &&
          typeof error.response === 'object' &&
          'status' in error.response &&
          (error.response as { status?: number }).status === 401
        ) {
          setErrors({ general: "Invalid credentials" });
        } else {
          setErrors({ general: "Login failed. Please try again." });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const selectRole = (nextRole: "SUPER_ADMIN" | "CASHIER") => {
    setRole(nextRole);
    setErrors({});
  };

  return (
    <div className="flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <form
          className="mt-8 space-y-6 bg-white py-8 px-6 shadow rounded-lg"
          onSubmit={handleSubmit}
        >
          <div className="flex justify-center">
            <Image
              src="/images/newlogo.png"
              alt="logo"
              width={140}
              height={128}
              className="object-contain"
              priority
              unoptimized
            />
          </div>
          <div>
            <p className="text-center text-xs font-medium uppercase tracking-wider text-gray-500 mb-2">
              Select Account Role
            </p>
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => selectRole("SUPER_ADMIN")}
                disabled={loading}
                className={`py-2 px-3 rounded-md text-sm font-semibold transition-colors ${
                  role === "SUPER_ADMIN"
                    ? "bg-green-600 text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Super Admin
              </button>
              <button
                type="button"
                onClick={() => selectRole("CASHIER")}
                disabled={loading}
                className={`py-2 px-3 rounded-md text-sm font-semibold transition-colors ${
                  role === "CASHIER"
                    ? "bg-green-600 text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Cashier
              </button>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className={`appearance-none relative block w-full px-3 py-2 border ${
                  errors.email ? "border-red-300" : "border-gray-300"
                } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  className={`appearance-none relative block w-full pr-10 py-2 pl-3 border ${
                    errors.password ? "border-red-300" : "border-gray-300"
                  } placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      fill="currentColor"
                      className="bi bi-eye text-gray-400"
                      viewBox="0 0 16 16"
                    >
                      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z" />
                      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      fill="currentColor"
                      className="bi bi-eye-slash text-gray-400"
                      viewBox="0 0 16 16"
                    >
                      <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z" />
                      <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829" />
                      <path d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>
            {errors.general && (
              <div className="mt-4">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              <a
                href="/forgot-password"
                className="font-medium text-gray-500 hover:text-gray-600"
              >
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "Signing in..."
                : role === "SUPER_ADMIN"
                ? "Sign in as Super Admin"
                : "Sign in as Cashier"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;