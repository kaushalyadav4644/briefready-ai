
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const PreferencesContext = createContext(null);

const STORAGE_KEY = "briefready_preferences";

const defaultPreferences = {
  theme: "dark",
  appearance: "dark",
  density: "comfortable",
  dashboardView: "overview",
  defaultDashboardView: "overview",
  defaultAnalysis: "balanced",
  defaultAnalysisApproach: "balanced",
  showWelcome: true,
  showWelcomeGuidance: true
};

function loadPreferences() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return defaultPreferences;

    const parsed = JSON.parse(stored);

    const theme = parsed.appearance || parsed.theme || "dark";
    const dashboardView =
      parsed.defaultDashboardView || parsed.dashboardView || "overview";
    const defaultAnalysis =
      parsed.defaultAnalysisApproach || parsed.defaultAnalysis || "balanced";
    const showWelcome =
      parsed.showWelcomeGuidance ?? parsed.showWelcome ?? true;

    return {
      ...defaultPreferences,
      ...parsed,

      theme,
      appearance: theme,

      dashboardView,
      defaultDashboardView: dashboardView,

      defaultAnalysis,
      defaultAnalysisApproach: defaultAnalysis,

      showWelcome,
      showWelcomeGuidance: showWelcome
    };
  } catch (error) {
    console.error("Could not load preferences:", error);
    return defaultPreferences;
  }
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(loadPreferences);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences)
      );
    } catch (error) {
      console.error("Could not save preferences:", error);
    }
  }, [preferences]);

  useEffect(() => {
    const root = document.documentElement;

    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const applyTheme = () => {
      const selectedTheme =
        preferences.appearance || preferences.theme || "dark";

      const activeTheme =
        selectedTheme === "system"
          ? mediaQuery.matches
            ? "dark"
            : "light"
          : selectedTheme;

      root.dataset.theme = activeTheme;

      root.classList.toggle(
        "dark",
        activeTheme === "dark"
      );

      root.classList.toggle(
        "light",
        activeTheme === "light"
      );
    };

    applyTheme();

    if (preferences.appearance === "system" ||
        preferences.theme === "system") {
      mediaQuery.addEventListener("change", applyTheme);

      return () => {
        mediaQuery.removeEventListener("change", applyTheme);
      };
    }
  }, [preferences.theme, preferences.appearance]);

  const updatePreference = (key, value) => {
    setPreferences((current) => {
      const updated = {
        ...current,
        [key]: value
      };

      if (key === "appearance" || key === "theme") {
        updated.appearance = value;
        updated.theme = value;
      }

      if (
        key === "defaultDashboardView" ||
        key === "dashboardView"
      ) {
        updated.dashboardView = value;
        updated.defaultDashboardView = value;
      }

      if (
        key === "defaultAnalysisApproach" ||
        key === "defaultAnalysis"
      ) {
        updated.defaultAnalysis = value;
        updated.defaultAnalysisApproach = value;
      }

      if (
        key === "showWelcomeGuidance" ||
        key === "showWelcome"
      ) {
        updated.showWelcome = value;
        updated.showWelcomeGuidance = value;
      }

      return updated;
    });
  };

  const updatePreferences = (newPreferences) => {
    setPreferences((current) => {
      let updated = {
        ...current,
        ...newPreferences
      };

      if (
        newPreferences.appearance !== undefined ||
        newPreferences.theme !== undefined
      ) {
        const theme =
          newPreferences.appearance ??
          newPreferences.theme;

        updated.theme = theme;
        updated.appearance = theme;
      }

      if (
        newPreferences.defaultDashboardView !== undefined ||
        newPreferences.dashboardView !== undefined
      ) {
        const view =
          newPreferences.defaultDashboardView ??
          newPreferences.dashboardView;

        updated.dashboardView = view;
        updated.defaultDashboardView = view;
      }

      if (
        newPreferences.defaultAnalysisApproach !== undefined ||
        newPreferences.defaultAnalysis !== undefined
      ) {
        const approach =
          newPreferences.defaultAnalysisApproach ??
          newPreferences.defaultAnalysis;

        updated.defaultAnalysis = approach;
        updated.defaultAnalysisApproach = approach;
      }

      if (
        newPreferences.showWelcomeGuidance !== undefined ||
        newPreferences.showWelcome !== undefined
      ) {
        const show =
          newPreferences.showWelcomeGuidance ??
          newPreferences.showWelcome;

        updated.showWelcome = show;
        updated.showWelcomeGuidance = show;
      }

      return updated;
    });
  };

  const resetPreferences = () => {
    setPreferences({ ...defaultPreferences });
  };

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        updatePreference,
        updatePreferences,
        resetPreferences
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error(
      "usePreferences must be used inside PreferencesProvider"
    );
  }

  return context;
}
