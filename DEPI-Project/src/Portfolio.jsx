import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom'
import './Portfolio.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TEMPLATE_ACCENTS = {
  minimal: '#A54F36',
  'dark-dev': '#58D6A5',
  bento: '#557B62',
  modern: '#FF765E',
  'split-sidebar': '#31624A',
  'swe-profile': '#2B50FF',
};
const AI_STYLE_OPTIONS = {
  heroLayout: ['centered', 'split', 'editorial'],
  projectLayout: ['cards', 'rows', 'featured'],
  cardStyle: ['soft', 'sharp', 'outline', 'raised'],
  sectionOrder: ['projects-first', 'about-first', 'skills-first'],
  typography: ['sans', 'serif', 'mono'],
  background: ['plain', 'grid', 'glow'],
};
const AI_STYLE_FONTS = {
  sans: { body: 'system-ui, sans-serif', heading: 'system-ui, sans-serif' },
  serif: { body: 'Georgia, serif', heading: 'Georgia, serif' },
  mono: { body: 'ui-monospace, monospace', heading: 'ui-monospace, monospace' },
};

function normalizeAiStyle(style = {}) {
  const defaultPalette = {
    pageBackground: '#f5f2eb',
    surface: '#fffdf8',
    text: '#292721',
    muted: '#706c62',
    heroBackground: '#233a4a',
    heroText: '#fffdf8',
    accent: '#df7355',
  };
  const palette = Object.fromEntries(
    Object.entries(defaultPalette).map(([key, fallback]) => [
      key,
      /^#[\da-f]{6}$/i.test(style.palette?.[key] || '') ? style.palette[key] : fallback,
    ]),
  );
  const pick = (key, fallback) => AI_STYLE_OPTIONS[key].includes(style[key]) ? style[key] : fallback;

  return {
    styleName: typeof style.styleName === 'string' ? style.styleName : 'Custom Portfolio',
    styleSummary: typeof style.styleSummary === 'string' ? style.styleSummary : '',
    heroLayout: pick('heroLayout', 'centered'),
    projectLayout: pick('projectLayout', 'cards'),
    cardStyle: pick('cardStyle', 'soft'),
    sectionOrder: pick('sectionOrder', 'projects-first'),
    typography: pick('typography', 'sans'),
    background: pick('background', 'plain'),
    palette,
  };
}

function SWEProfileTemplate({
  fullName = 'Developer',
  roleTitle = '',
  location = '',
  bio = '',
  headline = '',
  projects = [],
  githubUsername = '',
  socialLinks = {},
}) {
  const name = typeof fullName === 'string' && fullName.trim() ? fullName : 'Developer';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const githubHref = githubUsername
    ? `https://github.com/${encodeURIComponent(githubUsername)}`
    : socialLinks.github || '';
  const emailHref = socialLinks.email ? `mailto:${socialLinks.email}` : githubHref;
  const contactLabel = socialLinks.email ? 'Send me an email' : 'Message on GitHub';
  const profileFields = {
    fullName: name,
    githubUsername,
    roleTitle,
    location,
    headline,
    bio,
  };

  return (
    <main className="generated-portfolio theme-swe-profile">
      <div className="swe-profile__wrap" id="top">
        <header className="swe-profile__header">
          <a className="swe-profile__mark" href="#top">{name}</a>
          <nav className="swe-profile__nav" aria-label="Primary">
            <a href="#work">Work</a>
            <a href="#github">GitHub</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>

        <section className="swe-profile__hero" aria-label="Introduction">
          <div className="swe-profile__intro">
            <h1>{headline || (roleTitle ? `Hi, I'm a ${roleTitle}.` : 'Hello.')}</h1>
            <div className="swe-profile__who">
              <span className="swe-profile__avatar" aria-hidden="true">{initials}</span>
              <span>
                <strong>{name}</strong>
                <small>{[roleTitle, location].filter(Boolean).join(', ')}</small>
              </span>
            </div>
            {bio && <p className="swe-profile__bio">{bio}</p>}
            <div className="swe-profile__cta">
              {githubHref && (
                <a className="swe-profile__button swe-profile__button--primary" href={githubHref} target="_blank" rel="noreferrer">
                  View GitHub profile
                </a>
              )}
              <a className="swe-profile__button" href="#work">See projects</a>
            </div>
          </div>

          <aside className="swe-profile__editor" aria-label="Profile information">
            <div className="swe-profile__editor-bar">profile.json</div>
            <dl className="swe-profile__json">
              {Object.entries(profileFields).map(([key, value], index, fields) => (
                <div className="swe-profile__json-row" key={key}>
                  <dt>{JSON.stringify(key)}</dt>
                  <dd>{JSON.stringify(value || '')}{index < fields.length - 1 ? ',' : ''}</dd>
                </div>
              ))}
            </dl>
            <p className="swe-profile__editor-hint">A snapshot of the profile behind this portfolio.</p>
          </aside>
        </section>

        <section className="swe-profile__section" id="work">
          <h2>Selected work</h2>
          <p className="swe-profile__sub">Projects and technologies from this developer's portfolio.</p>
          {projects.length === 0 ? (
            <p className="swe-profile__muted">No projects added yet.</p>
          ) : (
            <div className="swe-profile__grid">
              {projects.map((project) => {
                const description = project.optimizedDescription || project.description;
                const techStack = Array.isArray(project.techStack)
                  ? project.techStack
                  : typeof project.techStack === 'string'
                    ? project.techStack.split(',').map((tech) => tech.trim()).filter(Boolean)
                    : [];

                return (
                  <article className="swe-profile__card" key={project._id || project.name}>
                    <h3>{project.name}</h3>
                    {description && <p>{description}</p>}
                    {techStack.length > 0 && (
                      <div className="swe-profile__tags">
                        {techStack.map((tech, index) => <span key={`${tech}-${index}`}>{tech}</span>)}
                      </div>
                    )}
                    <div className="swe-profile__project-links">
                      {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">View code</a>}
                      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo</a>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="swe-profile__section swe-profile__github" id="github">
          <h2>On GitHub</h2>
          <p className="swe-profile__sub">
            {githubUsername
              ? `Code, experiments, and open-source contributions live at github.com/${githubUsername}.`
              : 'Add a GitHub username to link your profile.'}
          </p>
          {githubHref && <a className="swe-profile__button" href={githubHref} target="_blank" rel="noreferrer">Open profile</a>}
        </section>

        <section className="swe-profile__section swe-profile__contact" id="contact">
          <h2>Open to new roles and collaborations.</h2>
          {emailHref && (
            <a className="swe-profile__button swe-profile__button--primary" href={emailHref} target={socialLinks.email ? undefined : '_blank'} rel={socialLinks.email ? undefined : 'noreferrer'}>
              {contactLabel}
            </a>
          )}
        </section>

        <footer className="swe-profile__footer">
          <span>© {new Date().getFullYear()} {name}</span>
          <span>Built with PortfolioGenie</span>
        </footer>
      </div>
    </main>
  );
}

function RoboticDashboardTemplate({
  fullName = 'Developer',
  roleTitle = '',
  location = '',
  bio = '',
  headline = '',
  projects = [],
  githubUsername = '',
  socialLinks = {},
}) {
  const name = typeof fullName === 'string' && fullName.trim() ? fullName : 'Developer';
  const handle = typeof githubUsername === 'string' ? githubUsername.trim() : '';
  const githubHref = handle
    ? `https://github.com/${encodeURIComponent(handle)}`
    : socialLinks.github || '';
  const emailHref = socialLinks.email ? `mailto:${socialLinks.email}` : githubHref;
  const introHeadline = headline || (roleTitle ? `Hi, I'm a ${roleTitle}.` : 'Hello.');
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const [typedHeadline, setTypedHeadline] = useState('');

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionPreference.matches) {
      setTypedHeadline(introHeadline);
      return undefined;
    }

    let position = 0;
    setTypedHeadline('');
    const timer = window.setInterval(() => {
      position += 1;
      setTypedHeadline(introHeadline.slice(0, position));
      if (position >= introHeadline.length) window.clearInterval(timer);
    }, 32);

    return () => window.clearInterval(timer);
  }, [introHeadline]);

  return (
    <main className="generated-portfolio theme-bento robotic-dashboard">
      <div className="robotic-dashboard__shell">
        <aside className="robotic-dashboard__rail mono" aria-label="Profile summary">
          <span className="robotic-dashboard__avatar" aria-hidden="true">{initials}</span>
          <div>
            <p className="robotic-dashboard__name">{name}</p>
            <dl className="robotic-dashboard__details">
              <dt>role</dt><dd>{roleTitle || '-'}</dd>
              <dt>loc</dt><dd>{location || '-'}</dd>
              <dt>git</dt><dd>{handle ? `@${handle}` : '-'}</dd>
            </dl>
          </div>
          <nav className="robotic-dashboard__nav" aria-label="Primary">
            <a href="#top">&gt; home</a>
            <a href="#about">&gt; about</a>
            <a href="#work">&gt; modules</a>
            <a href="#github">&gt; github</a>
            <a href="#contact">&gt; contact</a>
          </nav>
          <div className="robotic-dashboard__status">
            <span className="robotic-dashboard__status-dot" aria-hidden="true" />
            portfolio: online
          </div>
        </aside>

        <div className="robotic-dashboard__board" id="top">
          <section className="robotic-dashboard__panel robotic-dashboard__main span-12" aria-label="Introduction">
            <div className="robotic-dashboard__tab mono">
              <span>main.sys</span>
              <span>{roleTitle}</span>
            </div>
            <div className="robotic-dashboard__body">
              <p className="robotic-dashboard__boot mono">&gt; profile loaded</p>
              <h1>
                <span className="generated-portfolio__visually-hidden">{introHeadline}</span>
                <span aria-hidden="true">
                  {typedHeadline}
                  <span className="robotic-dashboard__cursor" />
                </span>
              </h1>
              <p className="robotic-dashboard__role-line mono">
                {[roleTitle, location].filter(Boolean).join(' / ')}
              </p>
            </div>
          </section>

          <section className="robotic-dashboard__panel span-7" id="about">
            <div className="robotic-dashboard__tab mono"><span>bio.txt</span></div>
            <div className="robotic-dashboard__body">
              <p className="robotic-dashboard__bio">{bio || 'No biography has been added yet.'}</p>
            </div>
          </section>

          <section className="robotic-dashboard__panel robotic-dashboard__github span-5" id="github">
            <div className="robotic-dashboard__tab mono"><span>git.link</span></div>
            <div className="robotic-dashboard__body">
              <p>
                {handle
                  ? `Code, experiments, and open-source contributions live at github.com/${handle}.`
                  : 'Add a GitHub username to link your profile.'}
              </p>
              {githubHref && (
                <a className="robotic-dashboard__button robotic-dashboard__button--primary" href={githubHref} target="_blank" rel="noreferrer">
                  View GitHub profile
                </a>
              )}
            </div>
          </section>

          {projects.length === 0 ? (
            <section className="robotic-dashboard__panel robotic-dashboard__card span-12" id="work">
              <div className="robotic-dashboard__tab mono"><span>modules</span></div>
              <div className="robotic-dashboard__body">
                <h2>No projects added</h2>
                <p className="robotic-dashboard__muted">Add projects to feature them on this dashboard.</p>
              </div>
            </section>
          ) : projects.map((project, index) => {
            const description = project.optimizedDescription || project.description;
            const techStack = Array.isArray(project.techStack)
              ? project.techStack
              : typeof project.techStack === 'string'
                ? project.techStack.split(',').map((tech) => tech.trim()).filter(Boolean)
                : [];

            return (
              <section
                className="robotic-dashboard__panel robotic-dashboard__card span-4"
                id={index === 0 ? 'work' : undefined}
                key={project._id || `${project.name}-${index}`}
              >
                <div className="robotic-dashboard__tab mono">
                  <span>{`module.${String(index + 1).padStart(2, '0')}`}</span>
                </div>
                <div className="robotic-dashboard__body">
                  <h2>{project.name}</h2>
                  {description && <p>{description}</p>}
                  {techStack.length > 0 && (
                    <div className="robotic-dashboard__tags mono">
                      {techStack.map((tech, techIndex) => <span key={`${tech}-${techIndex}`}>{tech}</span>)}
                    </div>
                  )}
                  <div className="robotic-dashboard__project-links">
                    {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer">View code</a>}
                    {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo</a>}
                  </div>
                </div>
              </section>
            );
          })}

          <section className="robotic-dashboard__panel robotic-dashboard__config span-8" aria-label="Profile data">
            <div className="robotic-dashboard__tab mono">
              <span>profile.json</span>
              <span>read-only</span>
            </div>
            <div className="robotic-dashboard__body">
              <div className="robotic-dashboard__config-form">
                <label>fullName<input value={name} readOnly /></label>
                <label>githubUsername<input value={handle} readOnly /></label>
                <label>roleTitle<input value={roleTitle} readOnly /></label>
                <label>location<input value={location} readOnly /></label>
                <label className="wide">headline<input value={introHeadline} readOnly /></label>
                <label className="wide">bio<textarea value={bio} rows="3" readOnly /></label>
              </div>
              <p className="robotic-dashboard__hint">Profile data shown here comes from the saved portfolio.</p>
            </div>
          </section>

          <section className="robotic-dashboard__panel robotic-dashboard__contact span-4" id="contact">
            <div className="robotic-dashboard__tab mono"><span>contact.cmd</span></div>
            <div className="robotic-dashboard__body">
              <h2>Open to new roles and collaborations.</h2>
              {emailHref && (
                <a
                  className="robotic-dashboard__button robotic-dashboard__button--primary"
                  href={emailHref}
                  target={socialLinks.email ? undefined : '_blank'}
                  rel={socialLinks.email ? undefined : 'noreferrer'}
                >
                  {socialLinks.email ? 'Send an email' : 'Message on GitHub'}
                </a>
              )}
            </div>
          </section>
        </div>

        <footer className="robotic-dashboard__footer mono">
          <span>© {new Date().getFullYear()} {name}</span>
          <span>Built with PortfolioGenie</span>
        </footer>
      </div>
    </main>
  );
}

export default function PortfolioPage({ slug }) {
  const portfolioRef = useRef(null);
  const projectBoundsRef = useRef(new WeakMap());
  const [portfolio, setPortfolio] = useState(null);
  const [typedName, setTypedName] = useState('');
  const [typedBio, setTypedBio] = useState('');
  const [typingPhase, setTypingPhase] = useState('idle');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch(`${API_BASE_URL}/api/portfolios/${slug}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Portfolio not found');
        }

        setPortfolio(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchPortfolio();
    }
  }, [slug]);

  useEffect(() => {
    if (!portfolio) return undefined;

    const fullName = typeof portfolio.fullName === 'string' ? portfolio.fullName : 'Developer'
    const roleTitle = typeof portfolio.roleTitle === 'string' ? portfolio.roleTitle : ''
    const seoMetadata = portfolio.seoMetadata || {}
    const title = typeof seoMetadata.metaTitle === 'string' && seoMetadata.metaTitle.trim()
      ? seoMetadata.metaTitle.trim()
      : `${fullName}${roleTitle ? ` | ${roleTitle}` : ' | Developer Portfolio'}`
    const description = typeof seoMetadata.metaDescription === 'string'
      && seoMetadata.metaDescription.trim()
      ? seoMetadata.metaDescription.trim().slice(0, 160)
      : typeof portfolio.bio === 'string'
        ? portfolio.bio.trim().slice(0, 160)
        : ''
    const keywords = Array.isArray(seoMetadata.keywords)
      ? seoMetadata.keywords.filter((keyword) => typeof keyword === 'string' && keyword.trim())
      : []
    const fallbackKeywords = Array.isArray(portfolio.skills)
      ? portfolio.skills
          .map((skill) => skill?.name)
          .filter((name) => typeof name === 'string' && name.trim())
      : []
    const metaDefinitions = [
      { attribute: 'name', key: 'description', content: description },
      { attribute: 'name', key: 'keywords', content: (keywords.length ? keywords : fallbackKeywords).join(', ') },
      { attribute: 'property', key: 'og:title', content: title },
      { attribute: 'property', key: 'og:description', content: description },
    ]
    const previousTitle = document.title
    const previousMeta = metaDefinitions.map((definition) => {
      const selector = `meta[${definition.attribute}="${definition.key}"]`
      let element = document.head.querySelector(selector)
      const created = !element
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(definition.attribute, definition.key)
        document.head.appendChild(element)
      }

      const hadContent = element.hasAttribute('content')
      const content = element.getAttribute('content')
      element.setAttribute('content', definition.content)
      return { element, created, hadContent, content }
    })
    document.title = title

    return () => {
      document.title = previousTitle
      previousMeta.forEach(({ element, created, hadContent, content }) => {
        if (created) {
          element.remove()
        } else if (hadContent) {
          element.setAttribute('content', content)
        } else {
          element.removeAttribute('content')
        }
      })
    }
  }, [portfolio])

  useEffect(() => {
    if (!portfolio) return undefined;

    const name = typeof portfolio.fullName === 'string' ? portfolio.fullName : '';
    const bio = typeof portfolio.bio === 'string' ? portfolio.bio : '';
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const shouldType = portfolio.themeConfig?.template === 'modern'
      && !motionPreference.matches;

    if (!shouldType) {
      setTypedName(name);
      setTypedBio(bio);
      setTypingPhase('done');
      return undefined;
    }

    let timer;
    let nameIndex = 0;
    let bioIndex = 0;
    const handleMotionPreferenceChange = (event) => {
      if (!event.matches) return;
      clearTimeout(timer);
      setTypedName(name);
      setTypedBio(bio);
      setTypingPhase('done');
    };
    motionPreference.addEventListener('change', handleMotionPreferenceChange);
    setTypedName('');
    setTypedBio('');
    setTypingPhase('name');

    const typeBio = () => {
      setTypingPhase('bio');
      const typeNextChunk = () => {
        bioIndex = Math.min(bioIndex + 2, bio.length);
        setTypedBio(bio.slice(0, bioIndex));
        if (bioIndex < bio.length) {
          timer = setTimeout(typeNextChunk, 24);
        } else {
          setTypingPhase('done');
        }
      };
      typeNextChunk();
    };

    const typeNextNameCharacter = () => {
      nameIndex += 1;
      setTypedName(name.slice(0, nameIndex));
      if (nameIndex < name.length) {
        timer = setTimeout(typeNextNameCharacter, 46);
      } else {
        setTypingPhase('pause');
        timer = setTimeout(typeBio, 280);
      }
    };

    timer = setTimeout(typeNextNameCharacter, 80);
    return () => {
      clearTimeout(timer);
      motionPreference.removeEventListener('change', handleMotionPreferenceChange);
    };
  }, [portfolio]);

  useEffect(() => {
    if (portfolio?.themeConfig?.template !== 'modern') return undefined;

    const root = portfolioRef.current;
    if (!root) return undefined;

    const revealTargets = root.querySelectorAll(
      '.generated-portfolio__section, .generated-portfolio__project',
    );
    if (!revealTargets.length) return undefined;

    const revealImmediately = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || !('IntersectionObserver' in window);
    if (revealImmediately) {
      revealTargets.forEach((target) => target.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.12,
    });

    revealTargets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [portfolio]);

  if (loading) {
    return <main className="portfolio-state">Loading portfolio...</main>;
  }

  if (error || !portfolio) {
    return (
      <main className="portfolio-state">
        <p>{error || 'Portfolio not found'}</p>
        <Link to="/">
          Create your own portfolio
        </Link>
      </main>
    );
  }

  const {
    fullName,
    roleTitle,
    location,
    bio,
    headline,
    skills = [],
    projects = [],
    socialLinks = {},
    githubUsername,
    themeConfig = {},
  } = portfolio;

  const allowedTemplates = ['modern', 'minimal', 'dark-dev', 'terminal', 'bento', 'split-sidebar', 'swe-profile', 'ai-generated'];
  const template = allowedTemplates.includes(themeConfig.template) ? themeConfig.template : 'modern';
  const aiStyle = template === 'ai-generated' ? normalizeAiStyle(themeConfig.aiStyle) : null;
  const isSplitSidebar = template === 'split-sidebar';
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const savedPrimaryColor = /^#[\da-f]{6}$/i.test(themeConfig.primaryColor || '')
    ? themeConfig.primaryColor
    : '#2867e8';
  const primaryColor = aiStyle?.palette.accent || TEMPLATE_ACCENTS[template] || savedPrimaryColor;
  const aiFont = aiStyle ? AI_STYLE_FONTS[aiStyle.typography] : null;
  const aiStyleClasses = aiStyle
    ? [
        `ai-hero-${aiStyle.heroLayout}`,
        `ai-projects-${aiStyle.projectLayout}`,
        `ai-card-${aiStyle.cardStyle}`,
        `ai-order-${aiStyle.sectionOrder}`,
        `ai-background-${aiStyle.background}`,
      ].join(' ')
    : '';
  const portfolioStyle = {
    '--portfolio-accent': primaryColor,
    ...(aiStyle ? {
      '--page-bg': aiStyle.palette.pageBackground,
      '--surface': aiStyle.palette.surface,
      '--text': aiStyle.palette.text,
      '--muted': aiStyle.palette.muted,
      '--hero-bg': aiStyle.palette.heroBackground,
      '--hero-text': aiStyle.palette.heroText,
      '--ai-font-body': aiFont.body,
      '--ai-font-heading': aiFont.heading,
    } : {}),
  };

  if (template === 'bento') {
    return (
      <RoboticDashboardTemplate
        fullName={fullName}
        roleTitle={roleTitle}
        location={location}
        bio={bio}
        headline={headline}
        projects={projects}
        githubUsername={githubUsername}
        socialLinks={socialLinks}
      />
    );
  }

  if (template === 'swe-profile') {
    return (
      <SWEProfileTemplate
        fullName={fullName}
        roleTitle={roleTitle}
        location={location}
        bio={bio}
        headline={headline}
        projects={projects}
        githubUsername={githubUsername}
        socialLinks={socialLinks}
      />
    );
  }

  const handleProjectPointerMove = (event) => {
    if (
      template !== 'modern'
      || event.pointerType === 'touch'
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const bounds = projectBoundsRef.current.get(event.currentTarget);
    if (!bounds || !bounds.width || !bounds.height) return;

    const horizontalPosition = (event.clientX - bounds.left) / bounds.width;
    const verticalPosition = (event.clientY - bounds.top) / bounds.height;
    const rotateX = ((0.5 - verticalPosition) * 8).toFixed(2);
    const rotateY = ((horizontalPosition - 0.5) * 8).toFixed(2);
    event.currentTarget.style.setProperty('--tilt-x', `${rotateX}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${rotateY}deg`);
  };

  const handleProjectPointerEnter = (event) => {
    if (
      template !== 'modern'
      || event.pointerType === 'touch'
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    projectBoundsRef.current.set(event.currentTarget, event.currentTarget.getBoundingClientRect());
  };

  const resetProjectTilt = (event) => {
    projectBoundsRef.current.delete(event.currentTarget);
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <main
      ref={portfolioRef}
      className={`generated-portfolio theme-${template}${aiStyleClasses ? ` ${aiStyleClasses}` : ''}`}
      style={portfolioStyle}
    >
      <div className={`generated-portfolio__inner${isSplitSidebar ? ' generated-portfolio__inner--split' : ''}`}>
        <header className="generated-portfolio__hero">
          <div className="generated-portfolio__topline">
            <span>PortfolioGenie</span>
            {location && <span>{location}</span>}
          </div>
          {isSplitSidebar && (
            <span className="generated-portfolio__avatar" aria-hidden="true">
              {initials}
            </span>
          )}
          <p className="generated-portfolio__eyebrow">{roleTitle || 'Developer portfolio'}</p>
          <h1>
            <span className="generated-portfolio__visually-hidden">{fullName}</span>
            <span aria-hidden="true">
              {template === 'modern' ? typedName : fullName}
              {template === 'modern' && typingPhase === 'name' && (
                <span className="generated-portfolio__typewriter-cursor" />
              )}
            </span>
          </h1>
          {headline && <p className="generated-portfolio__headline">{headline}</p>}
          {template === 'modern' && (
            <a className="generated-portfolio__hero-cta" href="#featured-projects">
              Explore projects <span aria-hidden="true">↓</span>
            </a>
          )}
          <nav className="generated-portfolio__links" aria-label="Profile links">
            {githubUsername && (
              <a href={`https://github.com/${githubUsername}`} target="_blank" rel="noreferrer">GitHub</a>
            )}
            {socialLinks.linkedin && (
              <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            )}
            {(socialLinks.website || socialLinks.portfolioUrl) && (
              <a href={socialLinks.website || socialLinks.portfolioUrl} target="_blank" rel="noreferrer">Website</a>
            )}
            {socialLinks.email && <a href={`mailto:${socialLinks.email}`}>Email</a>}
          </nav>
          {isSplitSidebar && (
            <div className="generated-portfolio__sidebar-about">
              <p className="generated-portfolio__eyebrow">About</p>
              <p className="generated-portfolio__bio">{bio}</p>
            </div>
          )}
          <span className="generated-portfolio__glow" aria-hidden="true" />
        </header>

        <div className="generated-portfolio__content">
          <section className="generated-portfolio__section generated-portfolio__section--about">
            <p className="generated-portfolio__eyebrow">Introduction</p>
            <h2>About me</h2>
            <p className="generated-portfolio__bio">
              <span className="generated-portfolio__visually-hidden">{bio}</span>
              <span aria-hidden="true">
                {template === 'modern' ? typedBio : bio}
                {template === 'modern' && typingPhase === 'bio' && (
                  <span className="generated-portfolio__typewriter-cursor" />
                )}
              </span>
            </p>
          </section>

          {skills.length > 0 && (
            <section
              className="generated-portfolio__section generated-portfolio__section--skills"
              style={{ '--reveal-delay': '90ms' }}
            >
              <p className="generated-portfolio__eyebrow">Tools of the trade</p>
              <h2>Skills</h2>
              <div className="generated-portfolio__skills">
                {skills.map((skill, index) => (
                  <span key={`${skill.name || skill}-${index}`}>{skill.name || skill}</span>
                ))}
              </div>
            </section>
          )}

          <section
            id="featured-projects"
            className="generated-portfolio__section generated-portfolio__section--projects"
            style={{ '--reveal-delay': '160ms' }}
          >
            <p className="generated-portfolio__eyebrow">Selected work</p>
            <h2>Projects</h2>
            {projects.length === 0 ? (
              <p className="generated-portfolio__muted">No projects added yet.</p>
            ) : (
              <div className="generated-portfolio__projects">
                {projects.map((project, index) => {
                  const description = project.optimizedDescription || project.description;
                  const techStack = Array.isArray(project.techStack)
                    ? project.techStack
                    : typeof project.techStack === 'string'
                      ? project.techStack.split(',').map((tech) => tech.trim()).filter(Boolean)
                      : [];

                  return (
                    <article
                      className="generated-portfolio__project"
                      key={project._id || project.name}
                      style={{ '--reveal-delay': `${Math.min(index, 5) * 70}ms` }}
                      onPointerEnter={template === 'modern' ? handleProjectPointerEnter : undefined}
                      onPointerMove={template === 'modern' ? handleProjectPointerMove : undefined}
                      onPointerLeave={template === 'modern' ? resetProjectTilt : undefined}
                      onPointerCancel={template === 'modern' ? resetProjectTilt : undefined}
                    >
                      <div className="generated-portfolio__project-title">
                        <h3>{project.name}</h3>
                        {typeof project.stars === 'number' && project.stars > 0 && (
                          <span>★ {project.stars}</span>
                        )}
                      </div>
                      {description && <p>{description}</p>}
                      {techStack.length > 0 && (
                        <div className="generated-portfolio__skills">
                          {techStack.map((tech, index) => <span key={`${tech}-${index}`}>{tech}</span>)}
                        </div>
                      )}
                      <div className="generated-portfolio__project-links">
                        {project.repoUrl && (
                          <a className="generated-portfolio__project-link--repo" href={project.repoUrl} target="_blank" rel="noreferrer">
                            View code <span aria-hidden="true">↗</span>
                          </a>
                        )}
                        {project.liveUrl && (
                          <a className="generated-portfolio__project-link--live" href={project.liveUrl} target="_blank" rel="noreferrer">
                            Live demo <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <footer className="generated-portfolio__footer">
            <span>{fullName}</span>
            <span>Built with PortfolioGenie</span>
          </footer>
        </div>
      </div>
    </main>
  );
}