import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../api/axios';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'HR' | 'Employee';
  last_login?: string;
  employee?: {
    id: number;
    employee_code: string;
    department: string;
    designation: string;
    phone?: string;
    joining_date?: string;
    salary?: number;
    photo?: string;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, password_confirmation: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const response = await api.get('/user');
      if (response.data?.success) {
        const userData = response.data.data;
        setUser(userData);
        localStorage.setItem('factoryflow_user', JSON.stringify(userData));
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      logoutLocal();
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('factoryflow_token');
      const cachedUser = localStorage.getItem('factoryflow_user');

      if (token && cachedUser) {
        setUser(JSON.parse(cachedUser));
        setIsLoading(false);
        // Refresh profile state silently in the background
        refreshUser().finally(() => setIsLoading(false));
      } else if (token) {
        await refreshUser().finally(() => setIsLoading(false));
      } else {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/login', { email, password });
      if (response.data?.success) {
        const { user: userData, token } = response.data.data;
        localStorage.setItem('factoryflow_token', token);
        localStorage.setItem('factoryflow_user', JSON.stringify(userData));
        setUser(userData);
      }
    } catch (error: any) {
      setIsLoading(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, password_confirmation: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/register', { name, email, password, password_confirmation });
      if (response.data?.success) {
        const { user: userData, token } = response.data.data;
        localStorage.setItem('factoryflow_token', token);
        localStorage.setItem('factoryflow_user', JSON.stringify(userData));
        setUser(userData);
      }
    } catch (error: any) {
      setIsLoading(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logoutLocal = () => {
    localStorage.removeItem('factoryflow_token');
    localStorage.removeItem('factoryflow_user');
    setUser(null);
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Error logging out:', error);
    } finally {
      logoutLocal();
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
