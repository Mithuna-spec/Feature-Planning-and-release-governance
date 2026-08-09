import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "../locales/en/common.json";
import enLanding from "../locales/en/landing.json";
import enAuth from "../locales/en/auth.json";
import enSidebar from "../locales/en/sidebar.json";
import enNavbar from "../locales/en/navbar.json";
import enDashboard from "../locales/en/dashboard.json";
import enAnalytics from "../locales/en/analytics.json";
import enFeatureFlags from "../locales/en/featureFlags.json";
import enAuditLogs from "../locales/en/auditLogs.json";
import enEnvironments from "../locales/en/environments.json";
import teCommon from "../locales/te/common.json";
import teLanding from "../locales/te/landing.json";
import teAuth from "../locales/te/auth.json";
import teSidebar from "../locales/te/sidebar.json";
import teNavbar from "../locales/te/navbar.json";
import teDashboard from "../locales/te/dashboard.json";
import teAnalytics from "../locales/te/analytics.json";
import teFeatureFlags from "../locales/te/featureFlags.json";
import teAuditLogs from "../locales/te/auditLogs.json";
import teEnvironments from "../locales/te/environments.json";
import hiCommon from "../locales/hi/common.json";
import hiLanding from "../locales/hi/landing.json";
import hiAuth from "../locales/hi/auth.json";
import hiSidebar from "../locales/hi/sidebar.json";
import hiNavbar from "../locales/hi/navbar.json";
import hiDashboard from "../locales/hi/dashboard.json";
import hiAnalytics from "../locales/hi/analytics.json";
import hiFeatureFlags from "../locales/hi/featureFlags.json";
import hiAuditLogs from "../locales/hi/auditLogs.json";
import hiEnvironments from "../locales/hi/environments.json";
import taCommon from "../locales/ta/common.json";
import taLanding from "../locales/ta/landing.json";
import taAuth from "../locales/ta/auth.json";
import taSidebar from "../locales/ta/sidebar.json";
import taNavbar from "../locales/ta/navbar.json";
import taDashboard from "../locales/ta/dashboard.json";
import taAnalytics from "../locales/ta/analytics.json";
import taFeatureFlags from "../locales/ta/featureFlags.json";
import taAuditLogs from "../locales/ta/auditLogs.json";
import taEnvironments from "../locales/ta/environments.json";
import knCommon from "../locales/kn/common.json";
import knLanding from "../locales/kn/landing.json";
import knAuth from "../locales/kn/auth.json";
import knSidebar from "../locales/kn/sidebar.json";
import knNavbar from "../locales/kn/navbar.json";
import knDashboard from "../locales/kn/dashboard.json";
import knAnalytics from "../locales/kn/analytics.json";
import knFeatureFlags from "../locales/kn/featureFlags.json";
import knAuditLogs from "../locales/kn/auditLogs.json";
import knEnvironments from "../locales/kn/environments.json";
import mrCommon from "../locales/mr/common.json";
import mrLanding from "../locales/mr/landing.json";
import mrAuth from "../locales/mr/auth.json";
import mrSidebar from "../locales/mr/sidebar.json";
import mrNavbar from "../locales/mr/navbar.json";
import mrDashboard from "../locales/mr/dashboard.json";
import mrAnalytics from "../locales/mr/analytics.json";
import mrFeatureFlags from "../locales/mr/featureFlags.json";
import mrAuditLogs from "../locales/mr/auditLogs.json";
import mrEnvironments from "../locales/mr/environments.json";
import frCommon from "../locales/fr/common.json";
import frLanding from "../locales/fr/landing.json";
import frAuth from "../locales/fr/auth.json";
import frSidebar from "../locales/fr/sidebar.json";
import frNavbar from "../locales/fr/navbar.json";
import frDashboard from "../locales/fr/dashboard.json";
import frAnalytics from "../locales/fr/analytics.json";
import frFeatureFlags from "../locales/fr/featureFlags.json";
import frAuditLogs from "../locales/fr/auditLogs.json";
import frEnvironments from "../locales/fr/environments.json";
import esCommon from "../locales/es/common.json";
import esLanding from "../locales/es/landing.json";
import esAuth from "../locales/es/auth.json";
import esSidebar from "../locales/es/sidebar.json";
import esNavbar from "../locales/es/navbar.json";
import esDashboard from "../locales/es/dashboard.json";
import esAnalytics from "../locales/es/analytics.json";
import esFeatureFlags from "../locales/es/featureFlags.json";
import esAuditLogs from "../locales/es/auditLogs.json";
import esEnvironments from "../locales/es/environments.json";
import deCommon from "../locales/de/common.json";
import deLanding from "../locales/de/landing.json";
import deAuth from "../locales/de/auth.json";
import deSidebar from "../locales/de/sidebar.json";
import deNavbar from "../locales/de/navbar.json";
import deDashboard from "../locales/de/dashboard.json";
import deAnalytics from "../locales/de/analytics.json";
import deFeatureFlags from "../locales/de/featureFlags.json";
import deAuditLogs from "../locales/de/auditLogs.json";
import deEnvironments from "../locales/de/environments.json";
import zhCommon from "../locales/zh/common.json";
import zhLanding from "../locales/zh/landing.json";
import zhAuth from "../locales/zh/auth.json";
import zhSidebar from "../locales/zh/sidebar.json";
import zhNavbar from "../locales/zh/navbar.json";
import zhDashboard from "../locales/zh/dashboard.json";
import zhAnalytics from "../locales/zh/analytics.json";
import zhFeatureFlags from "../locales/zh/featureFlags.json";
import zhAuditLogs from "../locales/zh/auditLogs.json";
import zhEnvironments from "../locales/zh/environments.json";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      landing: enLanding,
      auth: enAuth,
      sidebar: enSidebar,
      navbar: enNavbar,
      dashboard: enDashboard,
      analytics: enAnalytics,
      featureFlags: enFeatureFlags,
      auditLogs: enAuditLogs,
      environments: enEnvironments,
    },
    te: {
      common: teCommon,
      landing: teLanding,
      auth: teAuth,
      sidebar: teSidebar,
      navbar: teNavbar,
      dashboard: teDashboard,
      analytics: teAnalytics,
      featureFlags: teFeatureFlags,
      auditLogs: teAuditLogs,
      environments: teEnvironments,
    },
    hi: {
      common: hiCommon,
      landing: hiLanding,
      auth: hiAuth,
      sidebar: hiSidebar,
      navbar: hiNavbar,
      dashboard: hiDashboard,
      analytics: hiAnalytics,
      featureFlags: hiFeatureFlags,
      auditLogs: hiAuditLogs,
      environments: hiEnvironments,
    },
    ta: {
      common: taCommon,
      landing: taLanding,
      auth: taAuth,
      sidebar: taSidebar,
      navbar: taNavbar,
      dashboard: taDashboard,
      analytics: taAnalytics,
      featureFlags: taFeatureFlags,
      auditLogs: taAuditLogs,
      environments: taEnvironments,
    },
    kn: {
      common: knCommon,
      landing: knLanding,
      auth: knAuth,
      sidebar: knSidebar,
      navbar: knNavbar,
      dashboard: knDashboard,
      analytics: knAnalytics,
      featureFlags: knFeatureFlags,
      auditLogs: knAuditLogs,
      environments: knEnvironments,
    },
    mr: {
      common: mrCommon,
      landing: mrLanding,
      auth: mrAuth,
      sidebar: mrSidebar,
      navbar: mrNavbar,
      dashboard: mrDashboard,
      analytics: mrAnalytics,
      featureFlags: mrFeatureFlags,
      auditLogs: mrAuditLogs,
      environments: mrEnvironments,
    },
    fr: {
      common: frCommon,
      landing: frLanding,
      auth: frAuth,
      sidebar: frSidebar,
      navbar: frNavbar,
      dashboard: frDashboard,
      analytics: frAnalytics,
      featureFlags: frFeatureFlags,
      auditLogs: frAuditLogs,
      environments: frEnvironments,
    },
    es: {
      common: esCommon,
      landing: esLanding,
      auth: esAuth,
      sidebar: esSidebar,
      navbar: esNavbar,
      dashboard: esDashboard,
      analytics: esAnalytics,
      featureFlags: esFeatureFlags,
      auditLogs: esAuditLogs,
      environments: esEnvironments,
    },
    de: {
      common: deCommon,
      landing: deLanding,
      auth: deAuth,
      sidebar: deSidebar,
      navbar: deNavbar,
      dashboard: deDashboard,
      analytics: deAnalytics,
      featureFlags: deFeatureFlags,
      auditLogs: deAuditLogs,
      environments: deEnvironments,
    },
    zh: {
      common: zhCommon,
      landing: zhLanding,
      auth: zhAuth,
      sidebar: zhSidebar,
      navbar: zhNavbar,
      dashboard: zhDashboard,
      analytics: zhAnalytics,
      featureFlags: zhFeatureFlags,
      auditLogs: zhAuditLogs,
      environments: zhEnvironments,
    },
  },

  lng: "en",
  fallbackLng: "en",
  nsSeparator: ".",
  keySeparator: false,
  ns: ['common', 'landing', 'auth', 'sidebar', 'navbar', 'dashboard', 'analytics', 'featureFlags', 'auditLogs', 'environments'],
  defaultNS: "common",

  interpolation: {
    escapeValue: false,
  },

  react: {
    useSuspense: false,
  },
});

export default i18n;