import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { 
  FiToggleLeft, 
  FiUsers, 
  FiSliders, 
  FiLayers, 
  FiFileText, 
  FiBarChart2, 
  FiArrowRight, 
  FiCheckCircle, 
  FiCpu, 
  FiShield, 
  FiZap, 
  FiMenu, 
  FiX, 
  FiGithub, 
  FiTerminal, 
  FiGlobe, 
  FiActivity, 
  FiPlay, 
  FiCode,
  FiEye,
  FiSettings,
  FiSend,
  FiInfo,
  FiAlertTriangle
} from "react-icons/fi";

// System nodes layout mapping for tech stack diagram
const SYSTEM_NODES = {
  client: {
    title: "Client Application (React App)",
    subtitle: "Evaluation Gateway",
    description: "The React SDK initializes a WebSocket/SSE connection to fetch active flag states. Local caches ensure subsequent check evaluations take less than 1ms without blocking UI rendering.",
    latency: "< 1ms",
    icon: "React UI"
  },
  edge: {
    title: "Edge Cache Tier (Redis Cache)",
    subtitle: "High-Performance Key Value Store",
    description: "Maintains active flag definitions in memory. Provides microsecond-level rules retrieval for backend server integrations and keeps local edge servers aligned with change updates.",
    latency: "< 2ms",
    icon: "Redis"
  },
  api: {
    title: "Core Service Engine (FastAPI & SQLAlchemy)",
    subtitle: "Real-time Rules Evaluator & Dispatcher",
    description: "Evaluates advanced segment rules, geographical conditions, database targets, and rollouts. Distributes telemetry results and notifies clients immediately upon configuration changes.",
    latency: "< 8ms",
    icon: "FastAPI"
  },
  db: {
    title: "Data Integrity Layer (PostgreSQL)",
    subtitle: "System Source of Truth",
    description: "Safely persists environment setups, active user roles, complete audit log history, and targeting schema states. SQLAlchemy acts as the ORM to manage pool integrity.",
    latency: "Persistent Store",
    icon: "Postgres"
  }
};

export default function LandingPage() {
  const { t } = useTranslation();
  
  const nodes = {
    client: {
      ...SYSTEM_NODES.client,
      title: t("landing.nodeClientTitle"),
      subtitle: t("landing.nodeClientSubtitle"),
      description: t("landing.nodeClientDesc"),
      latency: t("landing.nodeClientLatency")
    },
    edge: {
      ...SYSTEM_NODES.edge,
      title: t("landing.nodeEdgeTitle"),
      subtitle: t("landing.nodeEdgeSubtitle"),
      description: t("landing.nodeEdgeDesc"),
      latency: t("landing.nodeEdgeLatency")
    },
    api: {
      ...SYSTEM_NODES.api,
      title: t("landing.nodeApiTitle"),
      subtitle: t("landing.nodeApiSubtitle"),
      description: t("landing.nodeApiDesc"),
      latency: t("landing.nodeApiLatency")
    },
    db: {
      ...SYSTEM_NODES.db,
      title: t("landing.nodeDbTitle"),
      subtitle: t("landing.nodeDbSubtitle"),
      description: t("landing.nodeDbDesc"),
      latency: t("landing.nodeDbLatency")
    }
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSystemNode, setActiveSystemNode] = useState("edge");
  
  // Interactive Toggle Sandbox State
  const [flags, setFlags] = useState({
    darkMode: true,
    aiAssistant: false,
    promoBanner: false
  });

  // Interactive Rollout Slider State
  const [rolloutPercentage, setRolloutPercentage] = useState(35);
  const [rolloutUsers, setRolloutUsers] = useState([]);

  // Generate 12 dummy users for rollout illustration
  useEffect(() => {
    const names = ["Alex", "Sarah", "Devon", "Elena", "Marcus", "Chloe", "Kofi", "Yuki", "Amara", "Lucas", "Sofia", "Zari"];
    const usersList = names.map((name, i) => {
      const hash = (i * 7 + 13) % 100; // Deterministic hash value between 0-99
      return {
        name,
        hash,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${name}&backgroundColor=6366f1,a855f7&textColor=ffffff`
      };
    });
    setRolloutUsers(usersList);
  }, []);

  // Smooth scroll handler
  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 antialiased overflow-x-hidden">
      
      {/* BACKGROUND DECORATIONS */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden z-0 opacity-40">
        <div className="absolute -top-[200px] left-[10%] w-[400px] h-[400px] rounded-full bg-indigo-600/30 blur-[120px]" />
        <div className="absolute -top-[150px] right-[10%] w-[450px] h-[450px] rounded-full bg-purple-600/25 blur-[140px]" />
        <div className="absolute top-[250px] left-[35%] w-[300px] h-[300px] rounded-full bg-indigo-500/20 blur-[100px]" />
      </div>

      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#07090e]/85 border-b border-slate-900 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-200">
              Feature<span className="text-indigo-400">Flow</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-400">
            <button onClick={() => scrollToSection("features")} className="hover:text-white transition-colors cursor-pointer">{t("landing.features")}</button>
            <button onClick={() => scrollToSection("workflow")} className="hover:text-white transition-colors cursor-pointer">{t("landing.workflow")}</button>
            <button onClick={() => scrollToSection("tech-stack")} className="hover:text-white transition-colors cursor-pointer">{t("landing.techStack")}</button>
            <button onClick={() => scrollToSection("why-us")} className="hover:text-white transition-colors cursor-pointer">{t("landing.contact")}</button>
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              {t("landing.login")}
            </Link>
            <Link to="/register" className="relative group overflow-hidden px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 transition-all duration-300 shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/35 ring-1 ring-white/10">
              <span className="relative z-10">{t("landing.getStarted")}</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-all"
            >
              {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu container */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-900 bg-[#07090e] px-4 pt-2 pb-6 space-y-3 shadow-2xl">
            <button 
              onClick={() => scrollToSection("features")} 
              className="block w-full text-left py-2 px-3 rounded-lg text-base font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              {t("landing.features")}
            </button>
            <button 
              onClick={() => scrollToSection("workflow")} 
              className="block w-full text-left py-2 px-3 rounded-lg text-base font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              {t("landing.workflow")}
            </button>
            <button 
              onClick={() => scrollToSection("tech-stack")} 
              className="block w-full text-left py-2 px-3 rounded-lg text-base font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              {t("landing.techStack")}
            </button>
            <button 
              onClick={() => scrollToSection("why-us")} 
              className="block w-full text-left py-2 px-3 rounded-lg text-base font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              {t("landing.contact")}
            </button>
            <hr className="border-slate-900 my-2" />
            <div className="flex flex-col space-y-2 pt-2">
              <Link to="/login" className="w-full text-center py-2.5 rounded-lg text-base font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors">
                {t("landing.login")}
              </Link>
              <Link to="/register" className="w-full text-center py-2.5 rounded-lg text-base font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors">
                {t("landing.getStarted")}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-12 pb-24 md:pt-20 md:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-8 text-center lg:text-left z-10">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold tracking-wide text-indigo-400">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span>{t("landing.enterpriseManagement")}</span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
                {t("landing.heroTitle")} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-300">
                  {t("landing.heroSubtitle")}
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-lg text-slate-400 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                {t("landing.heroDescription")}
              </p>

              {/* Action Links */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-4">
                <Link to="/register" className="w-full sm:w-auto text-center px-8 py-4 rounded-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-xl shadow-indigo-600/30">
                  {t("landing.getStarted")}
                </Link>
                <button 
                  onClick={() => scrollToSection("features")}
                  className="w-full sm:w-auto flex items-center justify-center px-8 py-4 rounded-xl font-semibold bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 hover:bg-slate-900 transition-all text-slate-300 hover:text-white"
                >
                  {t("landing.exploreDashboard")}
                  <FiArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>

              {/* Statistics Cards Grid */}
              <div className="grid grid-cols-3 gap-4 pt-6 max-w-lg mx-auto lg:mx-0">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900 text-center hover:border-indigo-500/20 transition-colors">
                  <div className="text-2xl font-extrabold text-white">{t("landing.statsActiveCount")}</div>
                  <div className="text-xs text-slate-500 mt-1">{t("landing.statsActiveLabel")}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900 text-center hover:border-indigo-500/20 transition-colors">
                  <div className="text-2xl font-extrabold text-white">{t("landing.statsEnvironmentsCount")}</div>
                  <div className="text-xs text-slate-500 mt-1">{t("landing.statsEnvironmentsLabel")}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-900 text-center hover:border-indigo-500/20 transition-colors">
                  <div className="text-2xl font-extrabold text-indigo-400">{t("landing.statsSuccessCount")}</div>
                  <div className="text-xs text-slate-500 mt-1">{t("landing.statsSuccessLabel")}</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Dashboard Mockup */}
            <div className="lg:col-span-6 z-10">
              <div className="relative group">
                {/* Glow Behind Dashboard */}
                <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 opacity-25 blur-lg group-hover:opacity-40 transition duration-1000" />
                
                {/* Dashboard Frame */}
                <div className="relative rounded-2xl bg-[#0c1017] border border-slate-800 shadow-2xl overflow-hidden">
                  
                  {/* Top Bar (Browser style) */}
                  <div className="bg-[#0f141e] border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/70" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                      <div className="w-3 h-3 rounded-full bg-green-500/70" />
                    </div>
                    <div className="text-xs font-mono text-slate-500 bg-slate-950 px-3 py-1 rounded border border-slate-900">
                      app.featureflow.io/environments/production
                    </div>
                    <div className="w-8" />
                  </div>

                  {/* Mock UI Container */}
                  <div className="p-5 space-y-6">
                    {/* Header bar */}
                    <div className="flex justify-between items-center pb-4 border-b border-slate-900">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-300">{t("landing.consoleTitle")}</h4>
                        <p className="text-xs text-slate-500">{t("landing.consoleSubtitle")}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
                        Production
                      </span>
                    </div>

                    {/* Interactive Sandbox Cards */}
                    <div className="space-y-3">
                      
                      {/* Flag Card 1 */}
                      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-850 flex items-center justify-between hover:bg-slate-900 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-semibold font-mono text-slate-200">{t("landing.consoleFlag1Key")}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          </div>
                          <p className="text-xs text-slate-500">{t("landing.consoleFlag1Desc")}</p>
                        </div>
                        <button
                          onClick={() => setFlags({ ...flags, darkMode: !flags.darkMode })}
                          className={`w-11 h-6 rounded-full transition-colors duration-200 relative focus:outline-none cursor-pointer ${flags.darkMode ? 'bg-indigo-600' : 'bg-slate-700'}`}
                        >
                          <span className={`w-4 h-4 rounded-full bg-white absolute top-1 left-1 transition-transform duration-200 ${flags.darkMode ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>

                      {/* Flag Card 2 */}
                      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-850 flex items-center justify-between hover:bg-slate-900 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-semibold font-mono text-slate-200">{t("landing.consoleFlag2Key")}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                          </div>
                          <p className="text-xs text-slate-500">{t("landing.consoleFlag2Desc")}</p>
                        </div>
                        <button
                          onClick={() => setFlags({ ...flags, aiAssistant: !flags.aiAssistant })}
                          className={`w-11 h-6 rounded-full transition-colors duration-200 relative focus:outline-none cursor-pointer ${flags.aiAssistant ? 'bg-indigo-600' : 'bg-slate-700'}`}
                        >
                          <span className={`w-4 h-4 rounded-full bg-white absolute top-1 left-1 transition-transform duration-200 ${flags.aiAssistant ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>

                      {/* Flag Card 3 */}
                      <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-850 flex items-center justify-between hover:bg-slate-900 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-semibold font-mono text-slate-200">{t("landing.consoleFlag3Key")}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                          </div>
                          <p className="text-xs text-slate-500">{t("landing.consoleFlag3Desc")}</p>
                        </div>
                        <button
                          onClick={() => setFlags({ ...flags, promoBanner: !flags.promoBanner })}
                          className={`w-11 h-6 rounded-full transition-colors duration-200 relative focus:outline-none cursor-pointer ${flags.promoBanner ? 'bg-indigo-600' : 'bg-slate-700'}`}
                        >
                          <span className={`w-4 h-4 rounded-full bg-white absolute top-1 left-1 transition-transform duration-200 ${flags.promoBanner ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>

                    </div>

                    {/* Resulting Application State Frame */}
                    <div className="mt-5 pt-4 border-t border-slate-900">
                      <div className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center">
                        <FiEye className="mr-1.5 text-indigo-400" /> {t("landing.consoleOutputPreview")}
                      </div>
                      
                      {/* Interactive Display Area */}
                      <div className={`p-4 rounded-xl border transition-all duration-300 ${flags.darkMode ? 'bg-slate-900 border-slate-800 text-white shadow-inner' : 'bg-slate-100 border-slate-300 text-slate-800 shadow-md'}`}>
                        {/* Promo Banner flag */}
                        {flags.promoBanner && (
                          <div className="mb-3 px-3 py-1.5 rounded bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-bold text-center animate-bounce shadow-md">
                            🔥 {t("landing.consolePromoText")}
                          </div>
                        )}

                        <div className="flex justify-between items-center">
                          <div className="space-y-1">
                            <h5 className="text-xs font-bold font-sans">{t("landing.consoleDashboardTitle")}</h5>
                            <p className={`text-[10px] ${flags.darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t("landing.consoleDashboardStatus")}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${flags.darkMode ? 'bg-slate-800 text-indigo-300' : 'bg-white text-indigo-600 shadow-sm border border-slate-200'}`}>
                            ID: #1092
                          </span>
                        </div>

                        {/* Chat assistant flag */}
                        {flags.aiAssistant ? (
                          <div className="mt-4 p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[10px] flex items-center space-x-2.5 animate-fadeIn">
                            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white text-[8px] font-bold shadow-md">
                              AI
                            </div>
                            <div className="flex-1">
                              <span className="font-bold block text-indigo-400">{t("landing.consoleAiAssistant")}</span>
                              <span className={flags.darkMode ? 'text-slate-300' : 'text-slate-600'}>t("landing.consoleAiGreeting")</span>
                            </div>
                          </div>
                        ) : (
                          <div className={`mt-4 p-2.5 rounded-lg border border-dashed border-slate-500/20 text-center text-[10px] select-none ${flags.darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            {t("landing.consoleAiDisabled")}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. PLATFORM FEATURES */}
      <section id="features" className="py-24 bg-[#0a0d14] relative border-y border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t("landing.featuresSectionTitle")}
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base">
              {t("landing.featuresSectionSubtitle")}
            </p>
          </div>

          {/* Six Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-indigo-500/30 transition-all duration-300 hover:translate-y-[-2px] group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 mb-6">
                <FiToggleLeft className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t("landing.featuresFlagTitle")}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("landing.feature1Desc")}
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-indigo-500/30 transition-all duration-300 hover:translate-y-[-2px] group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300 mb-6">
                <FiUsers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t("landing.featuresTargetingTitle")}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("landing.feature2Desc")}
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-indigo-500/30 transition-all duration-300 hover:translate-y-[-2px] group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 mb-6">
                <FiSliders className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t("landing.featuresRolloutsTitle")}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("landing.feature3Desc")}
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-indigo-500/30 transition-all duration-300 hover:translate-y-[-2px] group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300 mb-6">
                <FiLayers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t("landing.featuresEnvTitle")}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("landing.feature4Desc")}
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-indigo-500/30 transition-all duration-300 hover:translate-y-[-2px] group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 mb-6">
                <FiFileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t("landing.featuresAuditTitle")}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("landing.feature5Desc")}
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-8 rounded-2xl bg-slate-900/30 border border-slate-900 hover:border-indigo-500/30 transition-all duration-300 hover:translate-y-[-2px] group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300 mb-6">
                <FiBarChart2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t("landing.featuresAnalyticsTitle")}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t("landing.feature6Desc")}
              </p>
            </div>

          </div>

          {/* Interactive Progressive Rollout Slider Highlight */}
          <div className="mt-16 p-6 sm:p-8 rounded-2xl bg-slate-950 border border-slate-900 hover:border-slate-800 transition-all duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Info text */}
              <div className="lg:col-span-5 space-y-4">
                <span className="px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400">
                  Feature Spotlight
                </span>
                <h4 className="text-xl font-bold text-white">{t("landing.rolloutTitle")}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Adjust the client percentage slider to target a subset of your traffic dynamically. Hash evaluations are evaluated on the edge to ensure a user always receives a consistent experience.
                </p>
                <div className="pt-2">
                  <span className="text-xs font-mono text-indigo-300 bg-indigo-500/5 px-3 py-1.5 rounded border border-indigo-500/10">
                    Rule: sha256(user.key) % 100 &lt; {rolloutPercentage}
                  </span>
                </div>
              </div>

              {/* Slider & User list Simulator */}
              <div className="lg:col-span-7 space-y-6 bg-slate-900/30 p-5 rounded-xl border border-slate-900">
                <div className="flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
                  <span className="text-xs font-semibold text-slate-300">{t("landing.rolloutTargetLabel")}</span>
                  <div className="flex items-center space-x-3 w-full sm:w-2/3">
                    <span className="text-xs text-slate-500">0%</span>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={rolloutPercentage}
                      onChange={(e) => setRolloutPercentage(parseInt(e.target.value))}
                      className="flex-1 accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer focus:outline-none"
                    />
                    <span className="text-xs font-extrabold text-indigo-400 min-w-10 text-right">{rolloutPercentage}%</span>
                  </div>
                </div>

                {/* Simulated User Grid */}
                <div className="space-y-3">
                  <div className="text-xs font-medium text-slate-400">{t("landing.rolloutPreviewLabel")}</div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {rolloutUsers.map((user) => {
                      const isTargeted = user.hash < rolloutPercentage;
                      return (
                        <div 
                          key={user.name} 
                          className={`p-2 rounded-lg border flex flex-col items-center space-y-1.5 transition-all duration-300 ${isTargeted ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-950/40 border-slate-900 opacity-60'}`}
                        >
                          <img 
                            src={user.avatar} 
                            alt={user.name} 
                            className="w-6 h-6 rounded-full bg-slate-800"
                          />
                          <span className="text-[10px] font-medium text-slate-300">{user.name}</span>
                          <span className={`text-[8px] px-1 rounded font-bold ${isTargeted ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-900 text-slate-500'}`}>
                            {isTargeted ? 'Version B' : 'Version A'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 4. WORKFLOW */}
      <section id="workflow" className="py-24 relative overflow-hidden">
        
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-600/10 blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Section Header */}
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t("landing.workflowSubtitle")}
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base">
              {t("landing.workflowDescription")}
            </p>
          </div>

          {/* Workflow Stepper Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 relative">
            
            {/* Step 1 */}
            <div className="relative p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-850 transition-colors group">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-800/60 font-mono">01</div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 font-bold">
                1
              </div>
              <h4 className="text-md font-bold text-white mb-2">{t("landing.workflowStep1")}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                {t("landing.workflowStep1Desc")}
              </p>
              <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-20 text-slate-700">
                <FiArrowRight className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-850 transition-colors group">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-800/60 font-mono">02</div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 font-bold">
                2
              </div>
              <h4 className="text-md font-bold text-white mb-2">{t("landing.workflowStep2")}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                {t("landing.workflowStep2Desc")}
              </p>
              <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-20 text-slate-700">
                <FiArrowRight className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-850 transition-colors group">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-800/60 font-mono">03</div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 font-bold">
                3
              </div>
              <h4 className="text-md font-bold text-white mb-2">{t("landing.workflowStep3")}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                {t("landing.workflowStep3Desc")}
              </p>
              <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-20 text-slate-700">
                <FiArrowRight className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            {/* Step 4 */}
            <div className="relative p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-850 transition-colors group">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-800/60 font-mono">04</div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 font-bold">
                4
              </div>
              <h4 className="text-md font-bold text-white mb-2">{t("landing.workflowStep4")}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                {t("landing.workflowStep4Desc")}
              </p>
              <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-20 text-slate-700">
                <FiArrowRight className="w-5 h-5 animate-pulse" />
              </div>
            </div>

            {/* Step 5 */}
            <div className="relative p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-850 transition-colors group">
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-800/60 font-mono">05</div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 font-bold">
                5
              </div>
              <h4 className="text-md font-bold text-white mb-2">{t("landing.workflowStep5")}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                {t("landing.workflowStep5Desc")}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 5. TECH STACK & PLAYGROUND */}
      <section id="tech-stack" className="py-24 bg-[#0a0d14] relative border-y border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t("landing.techSectionTitle")}
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base">
              {t("landing.techSectionSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            
            {/* Tech Stack cards - Left Grid */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">{t("landing.techTitle")}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {t("landing.techSectionDescription")}
                </p>
              </div>

              {/* Technologies Mini Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-900 flex items-center space-x-3">
                  <div className="text-indigo-400 font-extrabold text-sm bg-indigo-500/10 px-2.5 py-1.5 rounded">React</div>
                  <span className="text-xs font-semibold text-slate-300">{t("landing.techReactDesc")}</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-900 flex items-center space-x-3">
                  <div className="text-indigo-400 font-extrabold text-sm bg-indigo-500/10 px-2.5 py-1.5 rounded">FastAPI</div>
                  <span className="text-xs font-semibold text-slate-300">{t("landing.techFastapiDesc")}</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-900 flex items-center space-x-3">
                  <div className="text-indigo-400 font-extrabold text-sm bg-indigo-500/10 px-2.5 py-1.5 rounded">Redis</div>
                  <span className="text-xs font-semibold text-slate-300">{t("landing.techRedisDesc")}</span>
                </div>
                <div className="p-4 rounded-xl bg-[#0d121c] border border-slate-900 flex items-center space-x-3">
                  <div className="text-indigo-400 font-extrabold text-sm bg-indigo-500/10 px-2.5 py-1.5 rounded">PG</div>
                  <span className="text-xs font-semibold text-slate-300">{t("landing.techPostgres")}</span>
                </div>
                <div className="p-4 rounded-xl bg-[#0d121c] border border-slate-900 flex items-center space-x-3 col-span-2">
                  <div className="text-indigo-400 font-extrabold text-sm bg-indigo-500/10 px-2.5 py-1.5 rounded">Recharts</div>
                  <span className="text-xs font-semibold text-slate-300">{t("landing.techRechartsDesc")}</span>
                </div>
              </div>

              {/* API and SDK badges */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-300">
                  <FiTerminal className="text-indigo-400" />
                  <span>{t("landing.techOverheadTitle")}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {t("landing.techOverheadTextPrefix")} <strong className="text-indigo-400">{t("landing.techOverheadVal")}</strong> {t("landing.techOverheadTextSuffix")}
                </p>
              </div>

            </div>

            {/* System Architecture Flowchart - Right */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="rounded-2xl bg-[#090b11]/85 border border-slate-900 shadow-2xl p-6 sm:p-8 space-y-8 relative">
                
                {/* Header inside schematic panel */}
                <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
                    <h4 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">{t("landing.infraSchematicTitle")}</h4>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {t("landing.ruleSyncOnline")}
                  </span>
                </div>

                {/* Nodes flowchart grid */}
                <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                  
                  {/* Grid Connectors (Absolute overlays for visual flows) */}
                  <div className="hidden md:block absolute top-[28px] left-[12%] right-[12%] h-0.5 border-t border-dashed border-slate-800/80 z-0" />

                  {/* Node 1: Client */}
                  <button 
                    onClick={() => setActiveSystemNode("client")}
                    className={`relative z-10 p-3 rounded-xl border flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all duration-300 ${activeSystemNode === 'client' ? 'bg-indigo-600/15 border-indigo-500 ring-2 ring-indigo-500/20 shadow-[0_0_25px_rgba(99,102,241,0.2)]' : 'bg-slate-950 border-slate-900 hover:border-slate-800'}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${activeSystemNode === 'client' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                      1
                    </div>
                    <span className="text-[11px] font-bold tracking-tight text-center text-slate-200">React UI</span>
                  </button>

                  {/* Node 2: Redis */}
                  <button 
                    onClick={() => setActiveSystemNode("edge")}
                    className={`relative z-10 p-3 rounded-xl border flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all duration-300 ${activeSystemNode === 'edge' ? 'bg-indigo-600/15 border-indigo-500 ring-2 ring-indigo-500/20 shadow-[0_0_25px_rgba(99,102,241,0.2)]' : 'bg-slate-950 border-slate-900 hover:border-slate-800'}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${activeSystemNode === 'edge' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                      2
                    </div>
                    <span className="text-[11px] font-bold tracking-tight text-center text-slate-200">Redis Cache</span>
                  </button>

                  {/* Node 3: FastAPI */}
                  <button 
                    onClick={() => setActiveSystemNode("api")}
                    className={`relative z-10 p-3 rounded-xl border flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all duration-300 ${activeSystemNode === 'api' ? 'bg-indigo-600/15 border-indigo-500 ring-2 ring-indigo-500/20 shadow-[0_0_25px_rgba(99,102,241,0.2)]' : 'bg-slate-950 border-slate-900 hover:border-slate-800'}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${activeSystemNode === 'api' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                      3
                    </div>
                    <span className="text-[11px] font-bold tracking-tight text-center text-slate-200">FastAPI Engine</span>
                  </button>

                  {/* Node 4: DB */}
                  <button 
                    onClick={() => setActiveSystemNode("db")}
                    className={`relative z-10 p-3 rounded-xl border flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all duration-300 ${activeSystemNode === 'db' ? 'bg-indigo-600/15 border-indigo-500 ring-2 ring-indigo-500/20 shadow-[0_0_25px_rgba(99,102,241,0.2)]' : 'bg-slate-950 border-slate-900 hover:border-slate-800'}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${activeSystemNode === 'db' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                      4
                    </div>
                    <span className="text-[11px] font-bold tracking-tight text-center text-slate-200">{t("landing.techPostgres")}</span>
                  </button>

                </div>

                {/* Node Detail Panel Card */}
                <div className="p-5 rounded-xl bg-[#07090d] border border-slate-900 flex flex-col space-y-3.5 relative overflow-hidden transition-all duration-300">
                  {/* Small ambient glow inside card based on latency */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-xl pointer-events-none" />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/10">
                        {nodes[activeSystemNode].subtitle}
                      </span>
                      <h5 className="text-md font-bold text-white tracking-tight">{nodes[activeSystemNode].title}</h5>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block font-mono">{t("landing.latencyOverheadLabel")}</span>
                      <span className="text-sm font-black font-mono text-green-400">{nodes[activeSystemNode].latency}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {nodes[activeSystemNode].description}
                  </p>

                  {/* Flow status trace mockup */}
                  <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span className="flex items-center space-x-1.5">
                      <FiZap className="text-indigo-400 w-3 h-3" />
                      <span>{t("landing.routingStateVerified")}</span>
                    </span>
                    <span>{t("landing.propagationSync")}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 6. WHY FEATUREFLOW */}
      <section id="why-us" className="py-24 relative overflow-hidden">
        
        {/* Decorative Grid SVG background */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Section Header */}
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t("landing.whyTitle")}
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base">
              {t("landing.whySubtitle")}
            </p>
          </div>

          {/* Four value proposition cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1 */}
            <div className="p-8 rounded-2xl bg-slate-900/10 border border-slate-900 flex space-x-5 hover:border-slate-800 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <FiZap className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-white">{t("landing.highPerformance")}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {t("landing.highPerformanceDesc")}
                </p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="p-8 rounded-2xl bg-slate-900/10 border border-slate-900 flex space-x-5 hover:border-slate-800 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                <FiShield className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-white">{t("landing.enterpriseReady")}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {t("landing.enterpriseReadyDesc")}
                </p>
              </div>
            </div>

            {/* Card 3 */}
            <div className="p-8 rounded-2xl bg-slate-900/10 border border-slate-900 flex space-x-5 hover:border-slate-800 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <FiCpu className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-white">{t("landing.safeDeployments")}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {t("landing.safeDeploymentsDesc")}
                </p>
              </div>
            </div>

            {/* Card 4 */}
            <div className="p-8 rounded-2xl bg-slate-900/10 border border-slate-900 flex space-x-5 hover:border-slate-800 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                <FiActivity className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-white">{t("landing.realtimeMonitoring")}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {t("landing.realtimeMonitoringDesc")}
                </p>
              </div>
            </div>

          </div>

          {/* CTA Banner */}
          <div className="mt-20 p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-indigo-900/30 to-purple-900/20 border border-indigo-500/20 text-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-indigo-600/10 blur-[60px] pointer-events-none" />
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">{t("landing.ctaTitle")}</h3>
            <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
              {t("landing.ctaSubtitle")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
              <Link to="/register" className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold bg-white text-slate-950 hover:bg-slate-100 transition-all text-sm shadow-lg">
                {t("landing.getStartedFree")}
              </Link>
              <button 
                onClick={() => scrollToSection("features")}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all text-slate-300 hover:text-white text-sm"
              >
                {t("landing.scheduleDemo")}
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="bg-[#05060a] border-t border-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            
            {/* Column 1: Logo & Tagline */}
            <div className="space-y-4 col-span-1 md:col-span-1">
              <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-lg font-bold tracking-tight text-white">
                  Feature<span className="text-indigo-400">Flow</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {t("landing.footerDescription")}
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-slate-900 hover:bg-indigo-600 text-slate-400 hover:text-white transition-colors">
                  <FiGithub className="w-4 h-4" />
                </a>
                <button onClick={() => scrollToSection("why-us")} className="p-2 rounded bg-slate-900 hover:bg-indigo-600 text-slate-400 hover:text-white transition-colors cursor-pointer">
                  <FiGlobe className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="space-y-4">
              <h5 className="text-xs font-extrabold uppercase tracking-widest text-slate-300">{t("landing.footerProduct")}</h5>
              <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
                <li><button onClick={() => scrollToSection("features")} className="hover:text-white transition-colors cursor-pointer">{t("landing.footerFeaturesOverview")}</button></li>
                <li><button onClick={() => scrollToSection("workflow")} className="hover:text-white transition-colors cursor-pointer">{t("landing.footerSystemWorkflow")}</button></li>
                <li><button onClick={() => scrollToSection("tech-stack")} className="hover:text-white transition-colors cursor-pointer">{t("landing.footerTechStackDetails")}</button></li>
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerViewLiveConsole")}</Link></li>
              </ul>
            </div>

            {/* Column 3: Documentation */}
            <div className="space-y-4">
              <h5 className="text-xs font-extrabold uppercase tracking-widest text-slate-300">{t("landing.footerDevelopers")}</h5>
              <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
                <li><a href="#tech-stack" onClick={(e) => { e.preventDefault(); scrollToSection("tech-stack"); }} className="hover:text-white transition-colors">{t("landing.footerSdkLibraries")}</a></li>
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerApiDocumentation")}</Link></li>
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerSecurityRules")}</Link></li>
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerSystemStatus")}</Link></li>
              </ul>
            </div>

            {/* Column 4: Contact/Enterprise */}
            <div className="space-y-4">
              <h5 className="text-xs font-extrabold uppercase tracking-widest text-slate-300">{t("landing.footerEnterprise")}</h5>
              <ul className="space-y-2.5 text-xs text-slate-400 font-medium">
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerPricingTiers")}</Link></li>
                <li><button onClick={() => scrollToSection("why-us")} className="hover:text-white transition-colors cursor-pointer">{t("landing.footerContactSales")}</button></li>
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerTrustCenter")}</Link></li>
                <li><Link to="/" className="hover:text-white transition-colors">{t("landing.footerSlaAgreements")}</Link></li>
              </ul>
            </div>

          </div>

          <div className="mt-16 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 font-medium">
            <div>
              &copy; {new Date().getFullYear()} FeatureFlow Inc. All rights reserved.
            </div>
            <div className="flex space-x-6 mt-4 sm:mt-0">
              <Link to="/" className="hover:text-slate-300 transition-colors">{t("landing.footerPrivacyPolicy")}</Link>
              <Link to="/" className="hover:text-slate-300 transition-colors">{t("landing.footerTermsOfService")}</Link>
              <Link to="/" className="hover:text-slate-300 transition-colors">{t("landing.footerSitemap")}</Link>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
