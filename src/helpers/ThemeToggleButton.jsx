import { useTheme } from "../contexts/ThemeContext.jsx";
import { Sun, Moon } from "lucide-react";

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="
        flex items-center justify-center
        w-10 h-10
        rounded-full
        bg-[var(--color-surface)]
        shadow-sm
        text-[var(--color-text)]
        hover:bg-[var(--color-hover)]
        transition-all duration-300 ease-in-out
      "
    >
      {theme === "dark" ? (
        <Sun className="w-5 h-5 text-[var(--color-primary)] transition-transform duration-300 rotate-0" />
      ) : (
        <Moon className="w-5 h-5 text-[var(--color-secondary)] transition-transform duration-300 rotate-0" />
      )}
    </button>
  );
}

export default ThemeToggleButton;
