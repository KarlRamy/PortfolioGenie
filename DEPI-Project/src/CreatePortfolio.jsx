import favIconImg from './assets/favIconImg.jpg'
import { Link } from 'react-router-dom'
import useAIGeneration from './hooks/useAIGeneration.js'
import useGitHubImport from './hooks/useGitHubImport.js'
import usePortfolioBuilder from './hooks/usePortfolioBuilder.js'

const TEMPLATE_OPTIONS = [
  { id: 'minimal', name: 'Minimalist Editorial', description: 'Serif-led storytelling with generous whitespace.' },
  { id: 'dark-dev', name: 'Dark Developer', description: 'A terminal-inspired dark theme with technical detail.' },
  { id: 'bento', name: 'Robotic Dashboard', description: 'A dark, terminal-inspired dashboard with a profile rail and project modules.' },
  { id: 'modern', name: 'Bold Creative', description: 'A high-impact gradient hero with elevated cards.' },
  { id: 'split-sidebar', name: 'Split Sidebar', description: 'A profile sidebar beside a scrollable project pane.' },
  { id: 'swe-profile', name: 'SWE Portfolio', description: 'A GitHub-first profile with a code-editor panel and project cards.' },
]

const CreatePortfolio = () => {
  const {
    data,
    setData,
    pendingAction,
    setPendingAction,
    actionFeedback,
    setActionFeedback,
    getStatusLabel,
    saveChanges,
    startOver,
    updateProject,
    addProject,
    removeProject,
    runRequest,
    setSaveStatus,
  } = usePortfolioBuilder()
  const { analyzeProfile } = useGitHubImport({
    data,
    setData,
    runRequest,
    setActionFeedback,
  })
  const {
    generateAiStyle,
    optimizeProjectDescription,
    generateAbout,
    buildPortfolio,
  } = useAIGeneration({
    data,
    setData,
    runRequest,
    setPendingAction,
    setActionFeedback,
    setSaveStatus,
  })
  const aiDesign = data.aiStyle?.aiStyle

  return (
    <div className="create-portfolio">
      <header className="portfolio-header">
        <Link to="/" aria-label="PortfolioGenie home" className="create-portfolio-header-logo">
          <img src={favIconImg} alt="PortfolioGenie logo" className="create-portfolio-logo" />
          <span>Portfolio<span style={{ color: '#2867e8' }}>Genie</span></span>
        </Link>
        <nav className="portfolio-nav" aria-label="Portfolio actions">
          <span className="save-status">{getStatusLabel()}</span>
          <button
            type="button"
            className="reset-portfolio-button"
            onClick={startOver}
            disabled={Boolean(pendingAction)}
          >
            Start over
          </button>
          <button type="button" className="save-button" onClick={saveChanges}>Save</button>
        </nav>
      </header>
      <main className="portfolio-builder">
        <aside className="portfolio-sidebar">
          <p className="sidebar-label">Your portfolio</p>
          <ol className="step-list">
            {[1, 2, 3].map((step) => (
              <li
                key={step}
                className={data.currentStep === step ? 'active' : data.currentStep > step ? 'complete' : ''}
              >
                <button
                  type="button"
                  onClick={() => setData((current) => ({ ...current, currentStep: step }))}
                >
                  <span className="step-number">{data.currentStep > step ? '✓' : `0${step}`}</span>
                  <span>
                    <strong>{step === 1 ? 'Connect GitHub' : step === 2 ? 'Shape your projects' : 'Make it yours'}</strong>
                    <small>{step === 1 ? 'Import your best work' : step === 2 ? 'Tell a stronger story' : 'Add your voice'}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="genie-tip">
            <span className="tip-icon" aria-hidden="true">✦</span>
            <strong>Genie tip</strong>
            <p>Your repository must have <b>README.md</b>.</p>
          </div>
        </aside>

        <section className="portfolio-content">
          {data.currentStep === 1 && (
            <div className="step-content">
              <p className="step-eyebrow">STEP 1 OF 3</p>
              <h1>Let's find your <span>best work.</span></h1>
              <p className="step-description">Connect your GitHub profile. Genie analyzes public activity to surface the projects and skills that make you stand out.</p>
              <div className="github-card">
                <label htmlFor="githubUsername">GitHub username</label>
                <div className="github-input-row">
                  <div className="github-input">
                    <span>github.com/</span>
                    <input
                      id="githubUsername"
                      type="text"
                      placeholder="username"
                      value={data.githubUsername}
                      onChange={(event) => setData({ ...data, githubUsername: event.target.value })}
                    />
                  </div>
                  <button
                    type="button"
                    className="analyze-button"
                    onClick={analyzeProfile}
                    disabled={Boolean(pendingAction)}
                  >
                    {pendingAction === 'github' ? 'Analyzing...' : '✦ Analyze profile'}
                  </button>
                </div>
                <small>We only read public profile data. No GitHub password required.</small>
              </div>
            </div>
          )}

          {data.currentStep === 2 && (
            <div className="step-content">
              <p className="step-eyebrow">STEP 2 OF 3</p>
              <h1>Turn your code into a <span>great story.</span></h1>
              <p className="step-description">Add context to your strongest builds. Genie improves clarity, impact, and search visibility without losing your voice.</p>
              <div className="form-card">
                {data.projects.length ? (
                  <div className="project-list">
                    {data.projects.map((project, index) => (
                      <article className="project-editor" key={project.id}>
                        <div className="project-editor-heading">
                          <h2>Project {index + 1}</h2>
                          {project.repoUrl && (
                            <a href={project.repoUrl} target="_blank" rel="noreferrer">View repository</a>
                          )}
                          <button type="button" className="remove-project-button" onClick={() => removeProject(project.id)}>
                            Remove
                          </button>
                        </div>
                        <div className="form-grid">
                          <label>Project name<input value={project.name} onChange={(event) => updateProject(project.id, 'name', event.target.value)} /></label>
                          <label>Tech stack<input value={project.techStack} onChange={(event) => updateProject(project.id, 'techStack', event.target.value)} placeholder="React, Node.js" /></label>
                          <label>Repository URL<input type="url" value={project.repoUrl} onChange={(event) => updateProject(project.id, 'repoUrl', event.target.value)} placeholder="https://github.com/username/project" /></label>
                          <label>Live demo URL<input type="url" value={project.liveUrl} onChange={(event) => updateProject(project.id, 'liveUrl', event.target.value)} placeholder="https://example.com" /></label>
                          <label className="full-width">Description<textarea value={project.description} onChange={(event) => updateProject(project.id, 'description', event.target.value)} /></label>
                        </div>
                        <button
                          type="button"
                          className="analyze-button ai-action-button"
                          onClick={() => optimizeProjectDescription(project.id)}
                          disabled={Boolean(pendingAction)}
                        >
                          {pendingAction === `description-${project.id}` ? 'Improving...' : '✦ Improve description with AI'}
                        </button>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="empty-projects-message">No projects yet. Add one manually or go back to analyze your GitHub profile.</p>
                )}
                <button type="button" className="add-project-button" onClick={addProject}>
                  + Add project
                </button>
              </div>
            </div>
          )}

          {data.currentStep === 3 && (
            <div className="step-content">
              <p className="step-eyebrow">STEP 3 OF 3</p>
              <h1>Now, make it sound <span>like you.</span></h1>
              <p className="step-description">Add your personal details, then choose a template or generate a fresh custom style. Each AI style generation and portfolio build uses an AI request, so free-tier daily limits apply.</p>
              <div className="form-card">
                <div className="form-grid">
                  <label>Your name<input value={data.name} onChange={(event) => setData({ ...data, name: event.target.value })} /></label>
                  <label>Your role<input value={data.role} onChange={(event) => setData({ ...data, role: event.target.value })} /></label>
                  <label>Location<input value={data.location} onChange={(event) => setData({ ...data, location: event.target.value })} /></label>
                  <label>Writing style
                    <select value={data.writingStyle} onChange={(event) => setData({ ...data, writingStyle: event.target.value })}>
                      <option>Thoughtful and minimal</option>
                      <option>Friendly and energetic</option>
                      <option>Technical and precise</option>
                    </select>
                  </label>
                  <label className="full-width">About me<textarea value={data.about} onChange={(event) => setData({ ...data, about: event.target.value })} /></label>
                </div>
                <button
                  type="button"
                  className="analyze-button ai-action-button"
                  onClick={generateAbout}
                  disabled={Boolean(pendingAction)}
                >
                  {pendingAction === 'about' ? 'Generating...' : '✦ Generate About me with AI'}
                </button>
              </div>
              <section className="template-picker" aria-labelledby="template-picker-title">
                <div className="template-picker-heading">
                  <h2 id="template-picker-title">Choose your portfolio style</h2>
                  <p>Choose a ready-made template, or generate a fresh custom design. Click “Let AI choose” again to create another variation.</p>
                </div>
                <div className="template-option-grid" role="group" aria-label="Portfolio template">
                  <button
                    type="button"
                    className="template-option"
                    aria-pressed={data.templateChoice === 'ai'}
                    aria-busy={pendingAction === 'style'}
                    disabled={Boolean(pendingAction)}
                    onClick={generateAiStyle}
                  >
                    <span
                      className="template-preview template-preview--ai"
                      style={aiDesign?.palette ? {
                        '--preview-bg': aiDesign.palette.pageBackground,
                        '--preview-surface': aiDesign.palette.surface,
                        '--preview-ink': aiDesign.palette.text,
                        '--preview-accent': aiDesign.palette.accent,
                      } : undefined}
                      data-ai-layout={aiDesign?.heroLayout}
                      data-ai-projects={aiDesign?.projectLayout}
                      data-ai-card={aiDesign?.cardStyle}
                      aria-hidden="true"
                    >
                      <span className="template-preview__topline" />
                      <span className="template-preview__title" />
                      <span className="template-preview__content"><i /><i /></span>
                    </span>
                    <span className="template-option-name">Let AI choose</span>
                    <span className="template-option-description">
                      {pendingAction === 'style'
                        ? 'Creating a fresh custom design...'
                        : aiDesign?.styleSummary || 'Generate a custom layout and visual style. Click again for another.'}
                    </span>
                    {aiDesign?.styleName && <span className="ai-style-name">{aiDesign.styleName}</span>}
                  </button>
                  {TEMPLATE_OPTIONS.map((template) => (
                    <button
                      type="button"
                      className="template-option"
                      key={template.id}
                      aria-pressed={data.templateChoice === template.id}
                      disabled={pendingAction === 'style'}
                      onClick={() => setData({ ...data, templateChoice: template.id })}
                    >
                      <span className={`template-preview template-preview--${template.id}`} aria-hidden="true">
                        <span className="template-preview__topline" />
                        <span className="template-preview__title" />
                        <span className="template-preview__content"><i /><i /></span>
                      </span>
                      <span className="template-option-name">{template.name}</span>
                      <span className="template-option-description">{template.description}</span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {actionFeedback && (
            <p className={`action-feedback ${actionFeedback.type}`} role={actionFeedback.type === 'error' ? 'alert' : 'status'}>
              {actionFeedback.message}
            </p>
          )}

          <div className="step-actions">
            {data.currentStep > 1 && (
              <button
                type="button"
                className="back-button"
                onClick={() => setData((current) => ({ ...current, currentStep: current.currentStep - 1 }))}
              >
                ← Back
              </button>
            )}
            {data.currentStep < 3
              ? (
                <button
                  type="button"
                  className="continue-button"
                  onClick={() => setData((current) => ({ ...current, currentStep: current.currentStep + 1 }))}
                >
                  Continue →
                </button>
              )
              : (
                <button
                  type="button"
                  className="continue-button"
                  onClick={buildPortfolio}
                  disabled={Boolean(pendingAction)}
                >
                  {pendingAction === 'build' ? 'AI is building...' : 'Build my portfolio with AI →'}
                </button>
              )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default CreatePortfolio
