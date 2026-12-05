import favIconImg from './assets/favIconImg.jpg'
import { useState, useEffect, useRef } from 'react'
import ThemeToggle from './ThemeToggle.jsx'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050'
const DRAFT_KEY = 'portfolio-draft'
const SAVE_KEY = 'portfolio-saved'
const LAST_TEMPLATE_KEY = 'portfolio-last-template'
const TEMPLATE_OPTIONS = [
  {
    id: 'minimal',
    name: 'Minimalist Editorial',
    description: 'Serif-led storytelling with generous whitespace.',
  },
  {
    id: 'dark-dev',
    name: 'Dark Developer',
    description: 'A terminal-inspired dark theme with technical detail.',
  },
  {
    id: 'bento',
    name: 'Bento Grid',
    description: 'An asymmetric grid for projects, skills, and highlights.',
  },
  {
    id: 'modern',
    name: 'Bold Creative',
    description: 'A high-impact gradient hero with elevated cards.',
  },
  {
    id: 'split-sidebar',
    name: 'Split Sidebar',
    description: 'A profile sidebar beside a scrollable project pane.',
  },
]
const PORTFOLIO_TEMPLATES = TEMPLATE_OPTIONS.map(({ id }) => id)

const requestApi = async (path, body) => {
  const options =
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`,
    )
  }

  return result
}

const initialState = () => {
  return {
    currentStep: 1,
    githubUsername: '',
    projects: [],
    name: '',
    role: '',
    location: '',
    writingStyle: 'Thoughtful and minimal',
    about: '',
    templateChoice: 'ai',
  }
}

const createProjectId = () =>
  `project-${Date.now()}-${Math.random().toString(36).slice(2)}`

const createEmptyProject = () => ({
  id: createProjectId(),
  name: '',
  techStack: '',
  description: '',
  repoUrl: '',
  liveUrl: '',
  stars: 0,
})

const normalizeTechStack = (techStack) => {
  const entries = Array.isArray(techStack)
    ? techStack
    : typeof techStack === 'string'
      ? techStack.split(',')
      : []
  const seen = new Set()

  return entries.reduce((normalized, entry) => {
    if (typeof entry !== 'string') return normalized

    const name = entry.trim().replace(/\s+/g, ' ')
    const key = name.toLowerCase()
    if (!name || seen.has(key)) return normalized

    seen.add(key)
    normalized.push(name)
    return normalized
  }, [])
}

const readStoredState = (key) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

const readPortfolioState = () => {
  const storedState = readStoredState(DRAFT_KEY) ?? readStoredState(SAVE_KEY)
  if (!storedState) return initialState()

  const projects = Array.isArray(storedState.projects)
    ? storedState.projects.map((project) => ({
        ...createEmptyProject(),
        ...project,
        id: project.id || createProjectId(),
      }))
    : storedState.projectName
      ? [
          {
            ...createEmptyProject(),
            name: storedState.projectName,
            techStack: storedState.techStack || '',
            description: storedState.description || '',
          },
        ]
      : []

  return { ...initialState(), ...storedState, projects }
}

const CreatePortfolio = () => {
  const [data, setData] = useState(readPortfolioState)

  const [saveStatus, setSavedStatus] = useState(() => {
    return localStorage.getItem(DRAFT_KEY) ? 'draft-saved' : 'saved'
  })
  const [pendingAction, setPendingAction] = useState('')
  const [actionFeedback, setActionFeedback] = useState(null)

  const isFirstRender = useRef(true)

  // State for build progress (only setter used)
  const [, setBuildProgress] = useState(null)
  // State for GitHub analysis (only setter used)
  const [, setIsAnalyzingGitHub] = useState(false)
  // State for About generation (only setter used)
  const [, setIsGeneratingAbout] = useState(false)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    setSavedStatus('saving-draft')

    const timer = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
      setSavedStatus('draft-saved')
    }, 500)

    return () => clearTimeout(timer)
  }, [data])

  const getStatusLabel = () => {
    if (saveStatus === 'saving-draft') return 'Saving draft...'
    if (saveStatus === 'draft-saved') return 'Draft saved'
    return 'All changes saved'
  }

  const saveChanges = () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    localStorage.removeItem(DRAFT_KEY)
    setSavedStatus('saved')
  }

  const buildPortfolio = async () => {
    const fullName = data.name.trim()
    const roleTitle = data.role.trim()
    const githubUsername = data.githubUsername.trim()
    const bio = data.about.trim()

    if (!fullName || !roleTitle || !githubUsername) {
      setActionFeedback({
        type: 'error',
        message: 'Add your name, role, and GitHub username before building.',
      })
      return
    }

    const projects = data.projects
      .filter(
        (project) => typeof project.name === 'string' && project.name.trim(),
      )
      .map((project) => {
        const techStack = normalizeTechStack(project.techStack)

        return {
          name: project.name.trim(),
          description: project.description || '',
          optimizedDescription: project.optimizedDescription || '',
          techStack,
          repoUrl: project.repoUrl || '',
          liveUrl: project.liveUrl || '',
          stars: Number.isFinite(project.stars) ? project.stars : 0,
        }
      })

    setPendingAction('build')
    setActionFeedback(null)
    setBuildProgress({
      stage: 'analyzing',
      message: 'Analyzing your profile and projects...',
      progress: 10,
    })

    try {
      const savedThemeConfig = readStoredState(SAVE_KEY)?.themeConfig
      const lastTemplate = localStorage.getItem(LAST_TEMPLATE_KEY)
      const rememberedTemplate = PORTFOLIO_TEMPLATES.includes(lastTemplate)
        ? lastTemplate
        : savedThemeConfig?.template
      const previousTemplate = PORTFOLIO_TEMPLATES.includes(rememberedTemplate)
        ? rememberedTemplate
        : ''
      const selectedTemplate = PORTFOLIO_TEMPLATES.includes(data.templateChoice)
        ? data.templateChoice
        : ''

      // Stage 1: AI Analysis
      setBuildProgress({
        stage: 'analyzing',
        message: 'Analyzing your profile and projects...',
        progress: 15,
      })
      const aiResult = await requestApi('/api/ai/build-portfolio', {
        fullName,
        roleTitle,
        location: data.location.trim(),
        writingStyle: data.writingStyle,
        currentBio: bio,
        previousTemplate,
        projects: projects.map(({ name, description, techStack }) => ({
          name,
          description,
          techStack,
        })),
      })

      // Stage 2: Content Generation
      setBuildProgress({
        stage: 'generating',
        message: 'Generating portfolio content with AI...',
        progress: 45,
      })
      const generated = aiResult.data
      const generatedBio =
        typeof generated?.aboutMe === 'string' ? generated.aboutMe.trim() : ''

      if (
        !generatedBio ||
        typeof generated.headline !== 'string' ||
        !generated.headline.trim() ||
        !generated.themeConfig
      ) {
        throw new Error(
          'The AI did not return a complete portfolio. Please try again.',
        )
      }

      const aiTemplate = PORTFOLIO_TEMPLATES.includes(
        generated.themeConfig.template,
      )
        ? generated.themeConfig.template
        : 'modern'
      const template =
        selectedTemplate ||
        (previousTemplate && aiTemplate === previousTemplate
          ? PORTFOLIO_TEMPLATES[
              (PORTFOLIO_TEMPLATES.indexOf(previousTemplate) + 1) %
                PORTFOLIO_TEMPLATES.length
            ]
          : aiTemplate)
      const generatedThemeConfig = { ...generated.themeConfig, template }
      const generatedProjects = projects.map((project, index) => ({
        ...project,
        optimizedDescription:
          generated.projectDescriptions?.[index] ||
          project.optimizedDescription ||
          project.description,
      }))
      const generatedSkills = normalizeTechStack(
        generatedProjects.flatMap((project) => project.techStack),
      ).map((name) => ({ name, category: 'Other' }))

      // Stage 3: Portfolio Creation
      setBuildProgress({
        stage: 'building',
        message: 'Building your portfolio...',
        progress: 75,
      })
      const result = await requestApi('/api/portfolios', {
        fullName,
        roleTitle,
        location: data.location.trim(),
        githubUsername,
        writingStyle: data.writingStyle,
        bio: generatedBio,
        headline: generated.headline,
        skills: generatedSkills,
        socialLinks: {
          github: `https://github.com/${githubUsername}`,
        },
        themeConfig: generatedThemeConfig,
        seoMetadata: {
          metaTitle: `${fullName} | Portfolio`,
          metaDescription: generatedBio.slice(0, 160),
          keywords: generatedSkills.map((skill) => skill.name),
        },
        projects: generatedProjects,
      })

      // Stage 4: Finalizing
      setBuildProgress({
        stage: 'finalizing',
        message: 'Finalizing and publishing...',
        progress: 95,
      })

      if (!result.data?.slug) {
        throw new Error('The server did not return a portfolio URL.')
      }

      let generatedProjectIndex = 0
      const savedState = {
        ...data,
        about: generatedBio,
        themeConfig: generatedThemeConfig,
        projects: data.projects.map((project) => {
          if (!project.name?.trim()) return project
          const generatedProject = generatedProjects[generatedProjectIndex]
          generatedProjectIndex += 1
          return {
            ...project,
            optimizedDescription:
              generatedProject?.optimizedDescription ||
              project.optimizedDescription,
          }
        }),
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(savedState))
      localStorage.setItem(LAST_TEMPLATE_KEY, generatedThemeConfig.template)
      localStorage.removeItem(DRAFT_KEY)
      setSavedStatus('saved')
      setBuildProgress({
        stage: 'complete',
        message: 'Portfolio created successfully!',
        progress: 100,
      })

      // Brief delay to show completion state
      setTimeout(() => {
        window.location.assign(
          `/portfolio/${encodeURIComponent(result.data.slug)}`,
        )
      }, 500)
    } catch (error) {
      setActionFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Could not build the portfolio.',
      })
      setBuildProgress({ stage: 'error', message: 'Build failed', progress: 0 })
    } finally {
      setPendingAction('')
    }
  }

  const updateProject = (projectId, field, value) => {
    setData((current) => ({
      ...current,
      projects: current.projects.map((project) =>
        project.id === projectId ? { ...project, [field]: value } : project,
      ),
    }))
  }

  const addProject = () => {
    setData((current) => ({
      ...current,
      projects: [...current.projects, createEmptyProject()],
    }))
  }

  const removeProject = (projectId) => {
    setData((current) => ({
      ...current,
      projects: current.projects.filter((project) => project.id !== projectId),
    }))
  }

  const analyzeProfile = () => {
    const username = data.githubUsername.trim()
    if (!username) {
      setActionFeedback({
        type: 'error',
        message: 'Enter a GitHub username first.',
      })
      return
    }

    setPendingAction('github')
    setActionFeedback(null)
    setIsAnalyzingGitHub(true)

    requestApi(`/api/github/${encodeURIComponent(username)}`)
      .then((result) => {
        const latestRepos = (
          Array.isArray(result.repos) ? [...result.repos] : []
        )
          .sort(
            (a, b) =>
              (Date.parse(b.updated_at || '') || 0) -
              (Date.parse(a.updated_at || '') || 0),
          )
          .slice(0, 3)
        const importedProjects = latestRepos.map((repo) => {
          const repoId = repo.id ?? repo.html_url ?? repo.name
          const projectId = `github-${repoId}`
          const existingProject = data.projects.find(
            (project) => project.id === projectId,
          )

          return {
            ...createEmptyProject(),
            ...existingProject,
            id: projectId,
            githubRepoId: repoId,
            name: repo.name,
            techStack: existingProject?.techStack || repo.language || '',
            description: existingProject?.description || repo.description || '',
            repoUrl: repo.html_url,
            stars: repo.stargazers_count || 0,
          }
        })

        setData((current) => ({
          ...current,
          githubUsername: username,
          name: current.name || result.profile?.name || '',
          location: current.location || result.profile?.location || '',
          projects: [
            ...importedProjects,
            ...current.projects.filter((project) => !project.githubRepoId),
          ],
        }))

        const importedCount = Math.min(
          Array.isArray(result.repos) ? result.repos.length : 0,
          3,
        )
        setActionFeedback({
          type: 'success',
          message: importedCount
            ? `Imported the ${importedCount} most recently updated repositories. Add or edit projects in the next step.`
            : `No public repositories found for ${username}. You can add projects manually in the next step.`,
        })
      })
      .catch((error) => {
        setActionFeedback({
          type: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Failed to analyze GitHub profile.',
        })
      })
      .finally(() => {
        setIsAnalyzingGitHub(false)
        setPendingAction('')
      })
  }

  const optimizeProjectDescription = (projectId) => {
    const project = data.projects.find((item) => item.id === projectId)
    if (!project || typeof project.name !== 'string' || !project.name.trim()) {
      setActionFeedback({
        type: 'error',
        message: 'Enter a project name before generating a description.',
      })
      return
    }

    setPendingAction(`description-${projectId}`)

    requestApi('/api/ai/optimize-project-description', {
      projectName: project.name,
      techStack: normalizeTechStack(project.techStack),
      description: project.description,
    })
      .then((result) => {
        updateProject(
          projectId,
          'description',
          result.data.optimizedDescription,
        )
        setActionFeedback({
          type: 'success',
          message: 'Project description improved.',
        })
      })
      .catch((error) => {
        setActionFeedback({
          type: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Failed to improve description.',
        })
      })
      .finally(() => {
        setPendingAction('')
      })
  }

  const generateAbout = () => {
    setPendingAction('about')
    setIsGeneratingAbout(true)

    requestApi('/api/ai/generate-about', {
      fullName: data.name,
      roleTitle: data.role,
      location: data.location,
      writingStyle: data.writingStyle,
      currentBio: data.about,
      projects: data.projects.map((project) => ({
        name: project.name,
        techStack: normalizeTechStack(project.techStack),
      })),
    })
      .then((result) => {
        setData((current) => ({ ...current, about: result.data.aboutMe }))
        setActionFeedback({
          type: 'success',
          message: 'About section generated.',
        })
      })
      .catch((error) => {
        setActionFeedback({
          type: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Failed to generate About section.',
        })
      })
      .finally(() => {
        setIsGeneratingAbout(false)
        setPendingAction('')
      })
  }

  return (
    <div className="create-portfolio">
      <header className="portfolio-header">
        <a
          href="/"
          aria-label="PortfolioGenie home"
          className="create-portfolio-header-logo hover-scale"
        >
          <img
            src={favIconImg}
            alt="PortfolioGenie logo"
            className="create-portfolio-logo"
          />
          <span>
            Portfolio<span style={{ color: '#2867e8' }}>Genie</span>
          </span>
        </a>
        <nav className="portfolio-nav" aria-label="Portfolio actions">
          <span className="save-status">{getStatusLabel()}</span>
          <button
            type="button"
            className="save-button btn-ghost-interactive"
            onClick={saveChanges}
          >
            Save
          </button>
          <ThemeToggle />
        </nav>
      </header>
      <main className="portfolio-builder">
        <aside className="portfolio-sidebar">
          <p className="sidebar-label">Your portfolio</p>
          <ol className="step-list stagger-in">
            {[1, 2, 3].map((step) => (
              <li
                key={step}
                className={
                  data.currentStep === step
                    ? 'active step-indicator'
                    : data.currentStep > step
                      ? 'complete step-indicator'
                      : 'step-indicator'
                }
              >
                <button
                  type="button"
                  className="tab-interactive"
                  onClick={() => setData({ ...data, currentStep: step })}
                >
                  <span className="step-number">
                    {data.currentStep > step ? '✓' : `0${step}`}
                  </span>
                  <span>
                    <strong>
                      {step === 1
                        ? 'Connect GitHub'
                        : step === 2
                          ? 'Shape your projects'
                          : 'Make it yours'}
                    </strong>
                    <small>
                      {step === 1
                        ? 'Import your best work'
                        : step === 2
                          ? 'Tell a stronger story'
                          : 'Add your voice'}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="genie-tip">
            <span className="tip-icon" aria-hidden="true">
              ✦
            </span>
            <strong>Genie tip</strong>
            <p>
              Your repository must have <b>README.md</b>.
            </p>
          </div>
        </aside>

        <section className="portfolio-content stagger-in">
          {data.currentStep === 1 && (
            <div className="step-content">
              <p className="step-eyebrow animate-slide-up">STEP 1 OF 3</p>
              <h1 className="animate-slide-up delay-1">
                Let's find your <span>best work.</span>
              </h1>
              <p className="step-description animate-slide-up delay-2">
                Connect your GitHub profile. Genie analyzes public activity to
                surface the projects and skills that make you stand out.
              </p>
              <div className="github-card card-interactive animate-slide-up delay-3">
                <label htmlFor="githubUsername" className="form-label">
                  GitHub username
                </label>
                <div className="github-input-row">
                  <div className="github-input">
                    <span>github.com/</span>
                    <input
                      id="githubUsername"
                      type="text"
                      placeholder="username"
                      value={data.githubUsername}
                      onChange={(e) =>
                        setData({ ...data, githubUsername: e.target.value })
                      }
                      className="form-input"
                    />
                  </div>
                  <button
                    type="button"
                    className="analyze-button btn-primary-interactive"
                    onClick={analyzeProfile}
                    disabled={Boolean(pendingAction)}
                  >
                    {pendingAction === 'github'
                      ? 'Analyzing...'
                      : '✦ Analyze profile'}
                  </button>
                </div>
                <small>
                  We only read public profile data. No GitHub password required.
                </small>
              </div>
            </div>
          )}

          {data.currentStep === 2 && (
            <div className="step-content">
              <p className="step-eyebrow animate-slide-up">STEP 2 OF 3</p>
              <h1 className="animate-slide-up delay-1">
                Turn your code into a <span>great story.</span>
              </h1>
              <p className="step-description animate-slide-up delay-2">
                Add context to your strongest builds. Genie improves clarity,
                impact, and search visibility without losing your voice.
              </p>
              <div className="form-card card-interactive animate-slide-up delay-3">
                {data.projects.length ? (
                  <div className="project-list stagger-in">
                    {data.projects.map((project, index) => (
                      <article
                        className="project-editor card-interactive"
                        key={project.id}
                      >
                        <div className="project-editor-heading">
                          <h2>Project {index + 1}</h2>
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-ghost-interactive"
                            >
                              View repository
                            </a>
                          )}
                          <button
                            type="button"
                            className="remove-project-button btn-ghost-interactive"
                            onClick={() => removeProject(project.id)}
                          >
                            Remove
                          </button>
                        </div>
                        <div className="form-grid">
                          <label className="form-label">
                            Project name
                            <input
                              value={project.name}
                              onChange={(e) =>
                                updateProject(
                                  project.id,
                                  'name',
                                  e.target.value,
                                )
                              }
                              className="form-input"
                            />
                          </label>
                          <label className="form-label">
                            Tech stack
                            <input
                              value={project.techStack}
                              onChange={(e) =>
                                updateProject(
                                  project.id,
                                  'techStack',
                                  e.target.value,
                                )
                              }
                              placeholder="React, Node.js"
                              className="form-input"
                            />
                          </label>
                          <label className="form-label">
                            Repository URL
                            <input
                              type="url"
                              value={project.repoUrl}
                              onChange={(e) =>
                                updateProject(
                                  project.id,
                                  'repoUrl',
                                  e.target.value,
                                )
                              }
                              placeholder="https://github.com/username/project"
                              className="form-input"
                            />
                          </label>
                          <label className="form-label">
                            Live demo URL
                            <input
                              type="url"
                              value={project.liveUrl}
                              onChange={(e) =>
                                updateProject(
                                  project.id,
                                  'liveUrl',
                                  e.target.value,
                                )
                              }
                              placeholder="https://example.com"
                              className="form-input"
                            />
                          </label>
                          <label className="form-label full-width">
                            Description
                            <textarea
                              value={project.description}
                              onChange={(e) =>
                                updateProject(
                                  project.id,
                                  'description',
                                  e.target.value,
                                )
                              }
                              className="form-textarea"
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          className="analyze-button ai-action-button btn-primary-interactive"
                          onClick={() => optimizeProjectDescription(project.id)}
                          disabled={Boolean(pendingAction)}
                        >
                          {pendingAction === `description-${project.id}`
                            ? 'Improving...'
                            : '✦ Improve description with AI'}
                        </button>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="empty-projects-message animate-fade-in">
                    No projects yet. Add one manually or go back to analyze your
                    GitHub profile.
                  </p>
                )}
                <button
                  type="button"
                  className="add-project-button btn-ghost-interactive"
                  onClick={addProject}
                >
                  + Add project
                </button>
              </div>
            </div>
          )}

          {data.currentStep === 3 && (
            <div className="step-content">
              <p className="step-eyebrow">STEP 3 OF 3</p>
              <h1>
                Now, make it sound <span>like you.</span>
              </h1>
              <p className="step-description">
                Add a few personal details, then choose one of five modern
                styles or let AI pick the best fit. Building uses one AI
                request, so free-tier daily limits apply.
              </p>
              <div className="form-card">
                <div className="form-grid">
                  <label>
                    Your name
                    <input
                      value={data.name}
                      onChange={(e) =>
                        setData({ ...data, name: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Your role
                    <input
                      value={data.role}
                      onChange={(e) =>
                        setData({ ...data, role: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Location
                    <input
                      value={data.location}
                      onChange={(e) =>
                        setData({ ...data, location: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Writing style
                    <select
                      value={data.writingStyle}
                      onChange={(e) =>
                        setData({ ...data, writingStyle: e.target.value })
                      }
                    >
                      <option>Thoughtful and minimal</option>
                      <option>Friendly and energetic</option>
                      <option>Technical and precise</option>
                    </select>
                  </label>
                  <label className="full-width">
                    About me
                    <textarea
                      value={data.about}
                      onChange={(e) =>
                        setData({ ...data, about: e.target.value })
                      }
                    />
                  </label>
                </div>
                <button
                  type="button"
                  className="analyze-button ai-action-button"
                  onClick={generateAbout}
                  disabled={Boolean(pendingAction)}
                >
                  {pendingAction === 'about'
                    ? 'Generating...'
                    : '✦ Generate About me with AI'}
                </button>
              </div>
              <section
                className="template-picker"
                aria-labelledby="template-picker-title"
              >
                <div className="template-picker-heading">
                  <h2 id="template-picker-title">
                    Choose your portfolio style
                  </h2>
                  <p>
                    Select a template, or let AI decide based on your profile
                    and projects.
                  </p>
                </div>
                <div
                  className="template-option-grid"
                  role="group"
                  aria-label="Portfolio template"
                >
                  <button
                    type="button"
                    className="template-option"
                    aria-pressed={data.templateChoice === 'ai'}
                    onClick={() => setData({ ...data, templateChoice: 'ai' })}
                  >
                    <span
                      className="template-preview template-preview--ai"
                      aria-hidden="true"
                    >
                      <span className="template-preview__topline" />
                      <span className="template-preview__title" />
                      <span className="template-preview__content">
                        <i />
                        <i />
                      </span>
                    </span>
                    <span className="template-option-name">Let AI choose</span>
                    <span className="template-option-description">
                      A look that suits your profile.
                    </span>
                  </button>
                  {TEMPLATE_OPTIONS.map((template) => (
                    <button
                      type="button"
                      className="template-option"
                      key={template.id}
                      aria-pressed={data.templateChoice === template.id}
                      onClick={() =>
                        setData({ ...data, templateChoice: template.id })
                      }
                    >
                      <span
                        className={`template-preview template-preview--${template.id}`}
                        aria-hidden="true"
                      >
                        <span className="template-preview__topline" />
                        <span className="template-preview__title" />
                        <span className="template-preview__content">
                          <i />
                          <i />
                        </span>
                      </span>
                      <span className="template-option-name">
                        {template.name}
                      </span>
                      <span className="template-option-description">
                        {template.description}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}

          {actionFeedback && (
            <p
              className={`action-feedback ${actionFeedback.type}`}
              role={actionFeedback.type === 'error' ? 'alert' : 'status'}
            >
              {actionFeedback.message}
            </p>
          )}

          <div className="step-actions">
            {data.currentStep > 1 && (
              <button
                type="button"
                className="back-button"
                onClick={() =>
                  setData({ ...data, currentStep: data.currentStep - 1 })
                }
              >
                ← Back
              </button>
            )}
            {data.currentStep < 3 ? (
              <button
                type="button"
                className="continue-button"
                onClick={() =>
                  setData({ ...data, currentStep: data.currentStep + 1 })
                }
              >
                Continue →
              </button>
            ) : (
              <button
                type="button"
                className="continue-button"
                onClick={buildPortfolio}
                disabled={Boolean(pendingAction)}
              >
                {pendingAction === 'build'
                  ? 'AI is building...'
                  : 'Build my portfolio with AI →'}
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default CreatePortfolio
