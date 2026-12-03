import { useEffect, useRef, useState } from 'react';
import './Portfolio.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TEMPLATE_ACCENTS = {
  minimal: '#A54F36',
  'dark-dev': '#58D6A5',
  bento: '#557B62',
  modern: '#FF765E',
  'split-sidebar': '#31624A',
};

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
        <a href="/">
          Create your own portfolio
        </a>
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

  const allowedTemplates = ['modern', 'minimal', 'dark-dev', 'terminal', 'bento', 'split-sidebar'];
  const template = allowedTemplates.includes(themeConfig.template) ? themeConfig.template : 'modern';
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
  const primaryColor = TEMPLATE_ACCENTS[template] || savedPrimaryColor;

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
      className={`generated-portfolio theme-${template}`}
      style={{ '--portfolio-accent': primaryColor }}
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