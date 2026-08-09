import api from "./api";

const authService = {
  /**
   * Register a new user
   */
  async register(name, email, password, role = "admin") {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
      role,
    });
    return response.data;
  },

  /**
   * Log in user and save token
   */
  async login(email, password) {
    const response = await api.post("/auth/login", {
      email,
      password,
    });
    const { access_token } = response.data;
    if (access_token) {
      localStorage.setItem("access_token", access_token);
    }
    return response.data;
  },

  /**
   * Fetch details of currently logged-in user
   */
  async getCurrentUser() {
    const response = await api.get("/auth/me");
    return response.data;
  },

  /**
   * Clear local storage token
   */
  logout() {
    localStorage.removeItem("access_token");
  },
};

export default authService;
