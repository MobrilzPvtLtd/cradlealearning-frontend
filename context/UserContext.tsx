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
  setUser: (user: User | null) => void;
}

// Create the context with a default value
const UserContext = createContext<UserContextType | undefined>(undefined);

// Create the provider component
export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const cookies = new Cookies();

  // Effect to load user data from cookie on component mount
  useEffect(() => {
    const userData = cookies.get("user");
    if (userData) {
      try {
        const UserInfo: User = (userData);
        setUser(UserInfo);
      } catch (error) {
        console.error('Error parsing user cookie:', error);
        setUser(null);
      }
    }
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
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