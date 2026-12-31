
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  signupUser,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore existing login session
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = localStorage.getItem("hireready_token");

      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();

        if (active) {
          setUser(response.data);
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
        logoutUser();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Signup
  const signup = async (payload) => {
    const response = await signupUser(payload);
    return response.data;
  };

  // Login
  const login = async (payload) => {
    const response = await loginUser(payload);
    const data = response.data;

    if (!data?.access_token) {
      throw new Error("Authentication token was not returned.");
    }

    localStorage.setItem(
      "hireready_token",
      data.access_token
    );

    try {
      const userResponse = await getCurrentUser();
      const currentUser = userResponse.data;

      setUser(currentUser);

      return currentUser;
    } catch (error) {
      console.error("User profile loading failed:", error);
      logoutUser();
      setUser(null);
      throw error;
    }
  };

  // Logout
  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
