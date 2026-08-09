import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiMail, FiLock, FiCheckCircle, FiShield, FiAlertTriangle, FiArrowRight } from "react-icons/fi";
import useAuth from "../hooks/useAuth";
import { useTranslation } from "react-i18next";
import SelectDropdown from "../components/common/SelectDropdown";
import AuthHeader from "../components/layout/AuthHeader";

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError(t("common.validationRequired"));
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await register(name, email, password, role);
      setIsSuccess(true);
      // Wait 2 seconds and redirect to login page
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message || t("auth.registrationFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans flex flex-col justify-center items-center p-4 relative overflow-hidden antialiased">
      {/* Background Glowing Ambient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-indigo-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-purple-600/15 blur-[120px] pointer-events-none" />

      {/* Top Header Logo & Switcher */}
      <AuthHeader />

      {/* Register Card */}
      <div className="w-full max-w-md bg-slate-900/40 border border-slate-800/80 backdrop-blur-xl rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10 ring-1 ring-white/5">
        
        {isSuccess ? (
          /* Success Screen View */
          <div className="py-8 text-center space-y-4 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 mb-2">
              <FiCheckCircle className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-extrabold text-white">{t("auth.registrationSuccessful")}</h2>
            <p className="text-slate-400 text-sm max-w-xs mx-auto">
              {t("auth.registrationSuccessSubtitle")}
            </p>
            <div className="pt-4 flex justify-center">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        ) : (
          /* Normal Form Screen View */
          <>
            <div className="mb-8 text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{t("auth.registerTitle")}</h2>
              <p className="text-slate-400 text-sm mt-2">{t("auth.registerSubtitle")}</p>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-200 text-sm animate-shake">
                <FiAlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full name input field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider pl-1" htmlFor="name">
                  {t("auth.name")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    <FiUser className="w-5 h-5" />
                  </span>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Email address input field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider pl-1" htmlFor="email">
                  {t("auth.email")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    <FiMail className="w-5 h-5" />
                  </span>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane.doe@featureflow.com"
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Password input field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider pl-1" htmlFor="password">
                  {t("auth.password")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    <FiLock className="w-5 h-5" />
                  </span>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Role selection dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider pl-1" htmlFor="role">
                  {t("auth.role")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                    <FiShield className="w-5 h-5" />
                  </span>
                  <SelectDropdown
                    value={role}
                    onChange={(val) => setRole(val)}
                    options={[
                      { value: "admin", label: t("auth.roleAdmin") },
                      { value: "developer", label: t("auth.roleDeveloper") },
                      { value: "viewer", label: t("auth.roleViewer") }
                    ]}
                    className="pl-11 bg-slate-950/50 border-slate-800 text-white rounded-2xl focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                    menuClassName="bg-[#0c101b] border-slate-800 text-white"
                    size="lg"
                    searchable={false}
                  />
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center py-3.5 px-6 mt-2 rounded-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>{t("auth.registerTitle")}</span>
                    <FiArrowRight className="ml-2 w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center border-t border-slate-800/80 pt-4 text-sm text-slate-400">
              {t("auth.alreadyHaveAccount")}{" "}
              <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors pl-1">
                {t("auth.signIn")}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
