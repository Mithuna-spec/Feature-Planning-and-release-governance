import { createContext, useContext, useState } from "react";

const EnvironmentContext = createContext();

export function EnvironmentProvider({ children }) {
  const [environment, setEnvironment] = useState("Development");

  return (
    <EnvironmentContext.Provider
      value={{ environment, setEnvironment }}
    >
      {children}
    </EnvironmentContext.Provider>
  );
}

export function useEnvironment() {
  return useContext(EnvironmentContext);
}