
import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@/types";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("mosque_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const mockUsers: User[] = [
      {
        id: "1",
        email: "admin@mosque.sa",
        fullName: "System Administrator",
        phoneNumber: "+966501234567",
        status: "active",
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "2", 
        email: "tech@mosque.sa",
        fullName: "Field Technician",
        phoneNumber: "+966509876543",
        status: "active", 
        role: "technician",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const foundUser = mockUsers.find(u => u.email === email);
    if (foundUser && password === "123456") {
      setUser(foundUser);
      localStorage.setItem("mosque_user", JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("mosque_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
