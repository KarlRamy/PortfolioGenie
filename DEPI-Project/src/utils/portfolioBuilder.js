export const DRAFT_KEY = 'portfolio-draft'
export const SAVE_KEY = 'portfolio-saved'
export const LAST_TEMPLATE_KEY = 'portfolio-last-template'
export const PORTFOLIO_TEMPLATES = [
  'minimal',
  'dark-dev',
  'bento',
  'modern',
  'split-sidebar',
  'swe-profile',
]

export const initialState = () => ({
  currentStep: 1,
  githubUsername: '',
  projects: [],
  name: '',
  role: '',
  location: '',
  writingStyle: 'Thoughtful and minimal',
  about: '',
  templateChoice: 'ai',
  aiStyle: null,
})

export const createProjectId = () => `project-${Date.now()}-${Math.random().toString(36).slice(2)}`

export const createEmptyProject = () => ({
  id: createProjectId(),
  name: '',
  techStack: '',
  description: '',
  repoUrl: '',
  liveUrl: '',
  stars: 0,
})

export const normalizeTechStack = (techStack) => {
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

export const createAiStylePayload = (data) => ({
  fullName: data.name,
  roleTitle: data.role,
  location: data.location,
  writingStyle: data.writingStyle,
  projects: data.projects
    .filter((project) => typeof project.name === 'string' && project.name.trim())
    .map((project) => ({
      name: project.name.trim(),
      description: project.description || '',
      techStack: normalizeTechStack(project.techStack),
    })),
  previousStyle: data.aiStyle?.aiStyle || null,
})

export const readStoredState = (key) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

export const readPortfolioState = () => {
  const storedState = readStoredState(DRAFT_KEY) ?? readStoredState(SAVE_KEY)
  if (!storedState) return initialState()

  const projects = Array.isArray(storedState.projects)
    ? storedState.projects.map((project) => ({
        ...createEmptyProject(),
        ...project,
        id: project.id || createProjectId(),
      }))
    : storedState.projectName
      ? [{
          ...createEmptyProject(),
          name: storedState.projectName,
          techStack: storedState.techStack || '',
          description: storedState.description || '',
        }]
      : []

  return { ...initialState(), ...storedState, projects }
}
