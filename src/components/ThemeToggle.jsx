import { useTheme } from '../context/useTheme.js'
import { Icon } from './Icon.jsx'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'light' ? 'dark' : 'light'

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={theme === 'dark'}
      title={`Switch to ${nextTheme} theme`}
    >
      <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
      <span>{theme === 'light' ? 'Dark' : 'Light'} mode</span>
    </button>
  )
}
