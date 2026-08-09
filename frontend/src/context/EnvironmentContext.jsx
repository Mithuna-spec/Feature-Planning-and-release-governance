import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";

const EnvironmentContext = createContext();

export function EnvironmentProvider({ children }) {
  const [environment, setEnvironmentState] = useState(null);
  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEnvironments = useCallback(async () => {
    try {
      const response = await api.get("/environments");
      setEnvironments(response.data);
      if (response.data.length > 0) {
        // Only set environment if not already set to a valid loaded environment
        setEnvironmentState((prev) => {
          if (prev && response.data.some((e) => e.id === prev)) {
            return prev;
          }
          return response.data[0].id;
        });
      }
    } catch (error) {
      console.error("Failed to fetch environments:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnvironments();
  }, [fetchEnvironments]);

  const setEnvironment = (id) => {
    setEnvironmentState(id);
  };

  return (
    <EnvironmentContext.Provider
      value={{
        environment,
        setEnvironment,
        environments,
        loading,
        refetchEnvironments: fetchEnvironments
      }}
    >
      {children}
    </EnvironmentContext.Provider>
  );
}

export function useEnvironment() {
  return useContext(EnvironmentContext);
}