"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Cookies from 'universal-cookie';

// Define the User type based on the provided JSON
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  address: string | null;
  contactNumber: string | null;
  fcmToken: string | null;
  logoUrl: string | null;
  currency: string;
  defaultFeeStructure: any | null;
  createdAt: string;
  updatedAt: string;
}

// Define the context type
interface UserContextType {
  user: User | null;
  // Replace the user entirely (persists to cookie)
  setUser: (user: User | null) => void;
  // Merge partial user data into existing user and persist
  setUserData: (data: Partial<User>) => void;
  // Convenience helper to update just the logo URL
  updateLogo: (logoUrl: string | null) => void;
}

// Create the context with a default value
const UserContext = createContext<UserContextType | undefined>(undefined);

// Create the provider component
export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const cookies = new Cookies();

  // Wrapper to replace the user and persist to cookie
  const setUser = (u: User | null) => {
    setUserState(u);
    try {
      if (u) {
        cookies.set('user', u, { path: '/', expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
      } else {
        cookies.remove('user', { path: '/' });
      }
    } catch (err) {
      console.error('Failed to persist user to cookie', err);
    }
  };

  // Merge partial user data into existing user and persist
  const setUserData = (data: Partial<User>) => {
    setUserState((prev) => {
      const updated = { ...(prev || {}), ...data } as User;
      try {
        cookies.set('user', updated, { path: '/', expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
      } catch (err) {
        console.error('Failed to persist user to cookie', err);
      }
      return updated;
    });
  };

  // Convenience helper to update only the logo URL
  const updateLogo = (logoUrl: string | null) => {
    setUserData({ logoUrl });
  };

  // Effect to load user data from cookie on component mount, but only if authenticated
  useEffect(() => {
    try {
      const token = cookies.get('authToken');
      if (token) {
        const userData = cookies.get('user');
        if (userData) {
          // assume cookie contains the parsed object already
          setUserState(userData as User);
        }
      } else {
        // no auth token, clear any stale user data
        setUserState(null);
        cookies.remove('user', { path: '/' });
      }
    } catch (error) {
      console.error('Error reading cookies:', error);
      setUserState(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, setUserData, updateLogo }}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook to use the UserContext
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};