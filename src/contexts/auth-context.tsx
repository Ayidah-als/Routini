import { createContext, useContext, useEffect, useState } from "react";
import { useGetMe, AuthUser, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useGetMe({
    query: {
      enabled: true,
      retry: false,
      queryKey: getGetMeQueryKey(),
      staleTime: 0,
    },
  });

  useEffect(() => {
    if (data) {
      setUser(data);
    } else if (isError) {
      setUser(null);
    }
  }, [data, isError]);

  const login = (newUser: AuthUser) => {
    // Clear all cached queries so previous user's data is gone
    queryClient.clear();
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
    queryClient.clear();
  };

  const refreshUser = () => {
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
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
