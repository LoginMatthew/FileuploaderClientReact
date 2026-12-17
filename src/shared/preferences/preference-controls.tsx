import { Languages, Moon, Sun } from 'lucide-react'
import { isLanguage, languages } from '../i18n/translations'
import { usePreferences } from './preferences'

export function PreferenceControls() {
  const { language, setLanguage, theme, toggleTheme, t } = usePreferences()
  const themeAction = t(theme === 'dark' ? 'switchToLight' : 'switchToDark')

  return (
    <div className="preferences">
      <label className="language-control">
        <Languages size={17} aria-hidden="true" />
        <span className="sr-only">{t('language')}</span>
        <select value={language} onChange={event => {
          const value = event.target.value
          if (isLanguage(value)) setLanguage(value)
        }}>
          {Object.entries(languages).map(([code, label]) => <option key={code} value={code} lang={code}>{label}</option>)}
        </select>
      </label>
      <button className="icon-button theme-toggle" type="button" onClick={toggleTheme} title={themeAction} aria-label={themeAction}>
        {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
      </button>
    </div>
  )
}
