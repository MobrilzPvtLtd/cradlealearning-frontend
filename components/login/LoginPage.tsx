"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Cookies from 'universal-cookie'; 
import api from "@/utils/axiosApi";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState('SUPER_ADMIN');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const cookies = new Cookies();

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
        const response = await api.post('/auth/login', { email, password, role });
        const { accessToken, refreshToken, user } = response.data;
        if (user.role === 'PARENT') {
          setErrors({ general: 'Parents must login through the mobile app.' });
        } else {
          cookies.set('authToken', accessToken, {
            path: '/',
            maxAge: 15 * 60, // 15 minutes
            sameSite: 'strict',
          });
          cookies.set('refreshToken', refreshToken, {
            path: '/',
            maxAge: 7 * 24 * 60 * 60, // 7 days
            sameSite: 'strict',
          });
          cookies.set('user', JSON.stringify(user), {
            path: '/',
            maxAge: 7 * 24 * 60 * 60,
            sameSite: 'strict',
          });
          router.push('/dashboard');
        }
      } catch (error: any) {
        if (error.response?.status === 401) {
          setErrors({ general: 'Invalid credentials' });
        } else {
          setErrors({ general: 'Login failed. Please try again.' });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const toggleRole = () => {
    setRole(prev => prev === 'SUPER_ADMIN' ? 'CASHIER' : 'SUPER_ADMIN');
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
            />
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
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    {showPassword ? (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    ) : (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                      />
                    )}
                  </svg>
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
              <a href="/forgot-password" className="font-medium text-gray-500 hover:text-gray-600">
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
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={toggleRole}
              className="text-sm text-blue-600 hover:text-blue-500 underline focus:outline-none"
              disabled={loading}
            >
              {role === 'SUPER_ADMIN' ? 'Login as Cashier' : 'Login as Super Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;