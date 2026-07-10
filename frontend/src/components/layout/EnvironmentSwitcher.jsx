import { useEffect, useState } from "react";
import api from "../../api/api";
import { useEnvironment } from "../../context/EnvironmentContext";

export default function EnvironmentSwitcher({ onEnvironmentChange }) {
  const [environments, setEnvironments] = useState([]);
  const { environment, setEnvironment } = useEnvironment();

  useEffect(() => {
    fetchEnvironments();
  }, []);

  async function fetchEnvironments() {
    try {
      const response = await api.get("/environments");
      setEnvironments(response.data);

      if (response.data.length > 0) {
        // If environment context state is still the default "Development" string or not matching any env ID,
        // let's set it to the first environment's ID.
        const firstEnv = response.data[0];
        
        // Check if environment is already a valid number (e.g. set by another load)
        if (typeof environment !== "number") {
          setEnvironment(firstEnv.id);
          if (onEnvironmentChange) {
            onEnvironmentChange(firstEnv.id);
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  function handleChange(e) {
    const id = Number(e.target.value);
    setEnvironment(id);
    if (onEnvironmentChange) {
      onEnvironmentChange(id);
    }
  }

  return (
    <select
      value={typeof environment === "number" ? environment : ""}
      onChange={handleChange}
      className="bg-transparent text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer pr-1 transition-colors duration-150 hover:text-indigo-600 border-none outline-none appearance-none"
    >
      {environments.map((env) => (
        <option key={env.id} value={env.id} className="text-slate-800 bg-white">
          {env.name}
        </option>
      ))}
    </select>
  );
}