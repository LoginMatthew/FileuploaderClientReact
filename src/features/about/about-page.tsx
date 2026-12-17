import { ArrowLeft, ArrowUpRight, Code2, Network, PanelsTopLeft, Server } from 'lucide-react'
import { Link } from 'react-router'
import { PreferenceControls } from '../../shared/preferences/preference-controls'
import { usePreferences } from '../../shared/preferences/preferences'
import { Brand } from '../../shared/ui/brand'

const repositories = [
  {
    name: 'reactRepository',
    description: 'reactRepositoryDescription',
    url: 'https://github.com/LoginMatthew/FileuploaderClientReact',
    Icon: Code2,
  },
  {
    name: 'angularRepository',
    description: 'angularRepositoryDescription',
    url: 'https://github.com/LoginMatthew/FileuploaderClient',
    Icon: PanelsTopLeft,
  },
  {
    name: 'serverRepository',
    description: 'serverRepositoryDescription',
    url: 'https://github.com/LoginMatthew/FileuploaderServer',
    Icon: Server,
  },
] as const

function RepositoryCards() {
  const { t } = usePreferences()

  return (
    <section className="about-projects" aria-label={t('relatedRepositories')}>
      {repositories.map(({ name, description, url, Icon }) => (
        <a className="surface about-project" key={name} href={url}>
          <span className="metric__icon"><Icon size={22} aria-hidden="true" /></span>
          <div className="about-project__details">
            <h2>{t(name)}</h2>
            <p>{t(description)}</p>
          </div>
          <span className="text-link">GitHub <ArrowUpRight size={17} aria-hidden="true" /></span>
        </a>
      ))}
    </section>
  )
}

export function AboutPage() {
  const { t } = usePreferences()

  return (
    <>
      <header className="page-heading about-heading">
        <div>
          <h1>{t('about')}</h1>
          <p>{t('aboutProjectDescription')}</p>
        </div>
      </header>
      <RepositoryCards />
    </>
  )
}

export function PublicAboutPage() {
  const { t } = usePreferences()

  return (
    <div className="public-about">
      <header className="public-about__header">
        <div className="public-about__bar">
          <Link to="/login"><Brand /></Link>
          <PreferenceControls />
        </div>
      </header>

      <main className="public-about__content">
        <section className="public-about__intro" aria-labelledby="public-about-title">
          <div>
            <h1 id="public-about-title">{t('about')}</h1>
            <p>{t('aboutProjectDescription')}</p>
            <Link to="/login" className="button public-about__sign-in">
              <ArrowLeft size={17} aria-hidden="true" />
              {t('login')}
            </Link>
          </div>
          <div className="public-about__art" aria-hidden="true">
            <span><Network size={44} strokeWidth={1.5} /></span>
          </div>
        </section>

        <div className="public-about__repositories">
          <RepositoryCards />
        </div>
      </main>
    </div>
  )
}
