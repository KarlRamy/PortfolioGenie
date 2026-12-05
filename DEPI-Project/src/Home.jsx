import { useEffect, useRef, useState } from 'react'
import favIconImg from './assets/favIconImg.jpg'
import ThemeToggle from './ThemeToggle.jsx'
import Footer from './Footer.jsx'

// Custom hook for scroll-triggered reveal animations
const useScrollReveal = (options = {}) => {
  const elementRef = useRef(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const [isVisible, setIsVisible] = useState(prefersReducedMotion)

  useEffect(() => {
    // Listen for changes to reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event) => {
      setPrefersReducedMotion(event.matches)
      if (event.matches) {
        setIsVisible(true)
      }
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  useEffect(() => {
    // Respect reduced motion preference - already handled by initial state
    if (prefersReducedMotion) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
        ...options,
      }
    )

    const currentElement = elementRef.current
    if (currentElement) {
      observer.observe(currentElement)
    }

    return () => {
      if (currentElement) {
        observer.unobserve(currentElement)
      }
    }
  }, [options, prefersReducedMotion])

  return [elementRef, isVisible]
}

const Logo = () => (
  <span className="brand-mark" aria-hidden="true">
    <img src={favIconImg} alt="PortfolioGenie logo" />
  </span>
)

const ArrowIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
    <path d="M4.5 10h11m-4.5-4.5L15.5 10 11 14.5" />
  </svg>
)

const features = [
  [
    '01',
    'Connect your GitHub',
    'We analyze your public repositories, languages, stars, and activity to find the work worth showing.',
  ],
  [
    '02',
    'Shape your story',
    'Genie turns technical details into clear project stories optimized for recruiters and search.',
  ],
  [
    '03',
    'Publish with confidence',
    'Preview a fast, accessible portfolio that looks considered on every screen—then make it yours.',
  ],
]

const handleSmoothScroll = (e) => {
  e.preventDefault()
  const target = document.getElementById('how-it-works')
  if (!target) return

  const targetPosition = target.getBoundingClientRect().top + window.scrollY
  const startPosition = window.scrollY
  const distance = targetPosition - startPosition
  const duration = 2000
  let startTime = null

  function animation(currentTime) {
    if (startTime === null) startTime = currentTime
    const timeElapsed = currentTime - startTime

    const run = easeInOutQuad(timeElapsed, startPosition, distance, duration)
    window.scrollTo(0, run)

    if (timeElapsed < duration) requestAnimationFrame(animation)
  }

  function easeInOutQuad(t, b, c, d) {
    t /= d / 2
    if (t < 1) return (c / 2) * t * t + b
    t--
    return (-c / 2) * (t * (t - 2) - 1) + b
  }

  requestAnimationFrame(animation)
}

const Home = () => {
  const [howItWorksRef, howItWorksVisible] = useScrollReveal()
  const [featuresRef, featuresVisible] = useScrollReveal()
  const [showcaseRef, showcaseVisible] = useScrollReveal()

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-nav">
          <a
            href="/"
            aria-label="PortfolioGenie home"
            className="home-header-logo animate-fade-in"
          >
            <Logo />
            <span>
              Portfolio<span style={{ color: '#2867e8' }}>Genie</span>
            </span>
          </a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#how-it-works" className="hover-lift">How it works</a>
            <a href="#features" className="hover-lift">Features</a>
            <a href="#showcase" className="hover-lift">Showcase</a>
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <a className="primary-button header-cta hover-scale" href="/CreatePortfolio">
              Build your portfolio <ArrowIcon />
            </a>
          </div>
        </div>
      </header>

      <main>
        <div className="hero-section">
          <div className="hero-content stagger-children">
            <div className="hero-eyebrow animate-slide-up">
              <span aria-hidden="true">💡</span>
              AI-powered portfolio builder
            </div>
            <h1 className="hero-heading animate-slide-up delay-1">
              Your Portfolio tells a story.
              <span className="hero-highlight">Make it count.</span>
            </h1>
            <p className="hero-description animate-slide-up delay-2" id="features">
              PortfolioGenie analyzes your GitHub, finds your strongest work, and
              helps you
              <br className="desktop-break" /> turn it into a professional
              portfolio recruiters actually want to read.
            </p>
            <div className="hero-actions animate-slide-up delay-3">
              <a className="hero-primary-button hover-lift" href="/CreatePortfolio">
                Create my portfolio <ArrowIcon />
              </a>
              <a
                className="hero-secondary-button hover-lift"
                href="#how-it-works"
                onClick={handleSmoothScroll}
              >
                See how it works <span aria-hidden="true">↓</span>
              </a>
            </div>
            <ul className="hero-benefits animate-slide-up delay-4">
              <li>
                <span aria-hidden="true">✓</span>No credit card
              </li>
              <li>
                <span aria-hidden="true">✓</span>Ready in minutes
              </li>
              <li>
                <span aria-hidden="true">✓</span>Built for developers
              </li>
            </ul>
          </div>
        </div>

        <section
          ref={howItWorksRef}
          className={`how-it-works-section reveal ${howItWorksVisible ? 'visible' : ''}`}
          id="how-it-works"
        >
          <div className="how-it-works-inner stagger-children">
            <div className="how-it-works-heading">
              <div className="how-it-works-title animate-slide-up">How it works</div>
              <h2 className="animate-slide-up delay-1">
                From repositories
                <br />
                to remarkable.
              </h2>
            </div>
            <p className="how-it-works-intro animate-slide-up delay-2">
              You did the hard part—you built the projects. PortfolioGenie handles
              the storytelling, structure, and presentation.
            </p>
            <div className="features-grid stagger-children" id="features">
              {features.map(([number, title, description], index) => (
                <article className="feature-card hover-lift" key={number} style={{ animationDelay: `${(index + 1) * 60}ms` }}>
                  <span className={`feature-number feature-${number} animate-scale-in`}>
                    {number}
                  </span>
                  <div>
                    <h3 className="feature-title animate-slide-up">{title}</h3>
                    <p className="feature-description animate-slide-up delay-1">{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          ref={featuresRef}
          className={`features-section reveal ${featuresVisible ? 'visible' : ''}`}
        >
          <div className="features-body stagger-children">
            <div className="features-heading">
              <div className="features-title animate-slide-up">
                AI That Writes Your Descriptions
              </div>
              <h2 className="animate-slide-up delay-1">
                Technical work, <span>clearly explained.</span>
              </h2>
            </div>
            <p className="features-intro animate-slide-up delay-2">
              Genie added outcomes, context, and searchable language while keeping
              the detaials that prove you know your craft.
            </p>
            <ul className="features-list stagger-children">
              <li className="animate-slide-in-left">
                <span aria-hidden="true">✓</span>SEO- friendly projects
                descriptions
              </li>
              <li className="animate-slide-in-left delay-1">
                <span aria-hidden="true">✓</span>Personalized suggestions
              </li>
              <li className="animate-slide-in-left delay-2">
                <span aria-hidden="true">✓</span>Clear, concise, and
                recruiter-friendly
              </li>
            </ul>
            <div className="feature-card hover-lift animate-slide-up delay-3">
              <div className="before animate-slide-in-left">
                <div className="before-head">
                  <h6>Before</h6>
                </div>
                <div className="before-p">
                  <p>
                    Made a dashboard using React. It shows data and has charts.
                    Used an API for the backend.
                  </p>
                </div>
              </div>
              <div className="middle animate-scale-in delay-1">
                <h6>Optimized by Genie</h6>
              </div>
              <div className="after animate-slide-in-right">
                <div className="after-header">
                  <h6>After</h6>
                </div>
                <div className="after-p">
                  <p>
                    Built a real-time analytics dashboard that transforms complex
                    product data into clear, actionable insights—using React, D3,
                    and a scalable API architecture.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          ref={showcaseRef}
          className={`showcase reveal ${showcaseVisible ? 'visible' : ''}`}
          id="showcase"
        >
          <div className="showcase-content stagger-children">
            <p className="showcase-eyebrow animate-slide-up">Made for your next opportunity</p>
            <h2 className="animate-slide-up delay-1">
              Stop sending recruiters to
              <br className="showcase-break" /> a list of repositories.
            </h2>
            <p className="showcase-description animate-slide-up delay-2">
              Build a focused portfolio that shows what you made, why it matters,
              and the developer you are becoming.
            </p>
            <a className="showcase-button hover-lift animate-slide-up delay-3" href="/CreatePortfolio">
              Build my portfolio free <ArrowIcon />
            </a>
          </div>
        </section>
        <Footer />
      </main>
    </div>
  )
}

export default Home
