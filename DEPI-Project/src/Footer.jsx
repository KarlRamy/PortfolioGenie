import { useTheme } from './useTheme'
import favIconImg from './assets/favIconImg.jpg'
import './Footer.css'

const Logo = () => (
  <span className="footer-logo-mark" aria-hidden="true">
    <img src={favIconImg} alt="PortfolioGenie logo" />
  </span>
)

const SocialIcon = ({ href, label, icon }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    aria-label={label}
    className="footer-social-link"
  >
    {icon}
  </a>
)

const EmailIcon = () => (
  <a
    href="mailto:martinelamir555@icloud.com"
    aria-label="Email"
    className="footer-social-link"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  </a>
)

export default function Footer() {
  const { theme } = useTheme()

  return (
    <footer className="site-footer" data-theme={theme}>
      <div className="footer-container">
        {/* Top Row - Brand on left, GitHub and Email on right */}
        <div className="footer-top">
          <div className="footer-brand">
            <a href="/" aria-label="PortfolioGenie home" className="footer-brand-link">
              <Logo />
              <span className="footer-brand-name">
                Portfolio<span className="footer-brand-accent">Genie</span>
              </span>
            </a>
          </div>
          <div className="footer-social" aria-label="Social links">
            <SocialIcon
              href="https://github.com/martinmounir/PortfolioGenie"
              label="GitHub"
              icon={
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
              }
            />
            <EmailIcon />
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider" />

        {/* Navigation Section - Centered */}
        <nav className="footer-nav" aria-label="Footer navigation">
          <ul className="footer-nav-list">
            <li><a href="#how-it-works">How it works</a></li>
            <li><a href="#features">Features</a></li>
            <li><a href="#showcase">Showcase</a></li>
            <li><a href="mailto:hello@portfoliogenie.com">Contact</a></li>
          </ul>
        </nav>

        {/* Bottom Section - Copyright left, Message right */}
        <div className="footer-bottom">
          <p className="footer-copyright">© 2026 PortfolioGenie. All rights reserved.</p>
          <p className="footer-message">Made for developers</p>
        </div>
      </div>
    </footer>
  )
}