'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, AuthResponse } from '@/types';
import { api, AuthService } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

const authService = new AuthService(api)

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);


useEffect(() => {
  async function fetchUser() {
    try {
      const data = await authService.getMe()
      setUser(data);
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }
  fetchUser()

}, [])
  async function login(identifier: string, password: string) {
    const data: AuthResponse = await authService.login(identifier, password)
    setUser(data.user);
    return data
  }



  function logout() {
    setUser(null);
    window.location.href = '/login';
  }

  return (
    <AuthContext value={{ user, isLoading, login, register: authService.register, logout }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
