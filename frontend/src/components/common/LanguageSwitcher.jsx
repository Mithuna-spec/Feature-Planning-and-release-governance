import { useTranslation } from "react-i18next";
import SelectDropdown from "./SelectDropdown";
import { FiGlobe } from "react-icons/fi";

const langOptions = [
  { value: "en", label: "🇺🇸 English" },
  { value: "te", label: "🇮🇳 తెలుగు" },
  { value: "hi", label: "🇮🇳 हिन्दी" },
  { value: "ta", label: "🇮🇳 தமிழ்" },
  { value: "kn", label: "🇮🇳 ಕನ್ನಡ" },
  { value: "mr", label: "🇮🇳 मराठी" },
  { value: "fr", label: "🇫🇷 Français" },
  { value: "es", label: "🇪🇸 Español" },
  { value: "de", label: "🇩🇪 Deutsch" },
  { value: "zh", label: "🇨🇳 中文" },
];

export default function LanguageSwitcher({ className = "", menuClassName = "", showLabel = true, theme = "light" }) {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
  };

  const activeLang = i18n.language ? i18n.language.split("-")[0] : "en";

  return (
    <div className="w-32 xs:w-36 sm:w-40 shrink-0 select-none">
      <SelectDropdown
        value={activeLang}
        onChange={handleLanguageChange}
        options={langOptions}
        icon={FiGlobe}
        searchable={true}
        theme={theme}
        className={className.includes("h-") ? className : `h-[38px] ${className}`}
        menuClassName={`bg-white border-slate-200 rounded-xl shadow-lg mt-1.5 ${menuClassName}`}
        renderValue={(selectedOption) => (
          <span className="flex flex-col text-left leading-tight py-0.5">
            <span className="text-[9px] uppercase tracking-wider font-bold opacity-75 text-slate-400">
              {t("common.language", "Language")}
            </span>
            <span className="text-xs sm:text-sm font-bold">
              {selectedOption ? selectedOption.label.split(" ").slice(1).join(" ") : "English"}
            </span>
          </span>
        )}
      />
    </div>
  );
}