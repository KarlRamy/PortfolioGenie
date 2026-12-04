import { useNavigate } from 'react-router-dom'
import { requestApi } from '../services/portfolioApi.js'
import {
  createAiStylePayload,
  DRAFT_KEY,
  LAST_TEMPLATE_KEY,
  normalizeTechStack,
  PORTFOLIO_TEMPLATES,
  readStoredState,
  SAVE_KEY,
} from '../utils/portfolioBuilder.js'

export default function useAIGeneration({
  data,
  setData,
  runRequest,
  setPendingAction,
  setActionFeedback,
  setSaveStatus,
}) {
  const navigate = useNavigate()

  const generateAiStyle = () => {
    runRequest(
      'style',
      '/api/ai/generate-style',
      createAiStylePayload(data),
      (result) => {
        const generatedStyle = result.data?.themeConfig
        if (!generatedStyle?.aiStyle) {
          throw new Error('The AI did not return a complete portfolio style.')
        }
        setData((current) => ({
          ...current,
          templateChoice: 'ai',
          aiStyle: generatedStyle,
        }))
      },
      (result) => `Generated a new style: ${result.data.themeConfig.aiStyle.styleName}. Click again for another.`,
    )
  }

  const optimizeProjectDescription = (projectId) => {
    const project = data.projects.find((item) => item.id === projectId)
    if (!project || typeof project.name !== 'string' || !project.name.trim()) {
      setActionFeedback({ type: 'error', message: 'Enter a project name before generating a description.' })
      return
    }

    runRequest(
      `description-${projectId}`,
      '/api/ai/optimize-project-description',
      {
        projectName: project.name,
        roleTitle: data.role,
        techStack: normalizeTechStack(project.techStack),
        description: project.description,
      },
      (result) => {
        setData((current) => ({
          ...current,
          projects: current.projects.map((item) =>
            item.id === projectId
              ? { ...item, description: result.data.optimizedDescription }
              : item,
          ),
        }))
      },
      'Project description improved.',
    )
  }

  const generateAbout = () => {
    runRequest(
      'about',
      '/api/ai/generate-about',
      {
        fullName: data.name,
        roleTitle: data.role,
        location: data.location,
        writingStyle: data.writingStyle,
        currentBio: data.about,
        projects: data.projects.map((project) => ({
          name: project.name,
          description: project.description,
          techStack: normalizeTechStack(project.techStack),
        })),
      },
      (result) => {
        setData((current) => ({ ...current, about: result.data.aboutMe }))
      },
      'About section generated.',
    )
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
      .filter((project) => typeof project.name === 'string' && project.name.trim())
      .map((project) => ({
        name: project.name.trim(),
        description: project.description || '',
        optimizedDescription: project.optimizedDescription || '',
        techStack: normalizeTechStack(project.techStack),
        repoUrl: project.repoUrl || '',
        liveUrl: project.liveUrl || '',
        stars: Number.isFinite(project.stars) ? project.stars : 0,
      }))
    setPendingAction('build')
    setActionFeedback(null)

    try {
      let generatedAiStyle = data.templateChoice === 'ai' ? data.aiStyle : null
      if (data.templateChoice === 'ai' && !generatedAiStyle?.aiStyle) {
        const styleResult = await requestApi('/api/ai/generate-style', createAiStylePayload(data))
        generatedAiStyle = styleResult.data?.themeConfig
        if (!generatedAiStyle?.aiStyle) {
          throw new Error('The AI did not return a complete portfolio style.')
        }
      }

      const savedThemeConfig = readStoredState(SAVE_KEY)?.themeConfig
      const lastTemplate = localStorage.getItem(LAST_TEMPLATE_KEY)
      const rememberedTemplate = PORTFOLIO_TEMPLATES.includes(lastTemplate)
        ? lastTemplate
        : savedThemeConfig?.template
      const previousTemplate = PORTFOLIO_TEMPLATES.includes(rememberedTemplate) ? rememberedTemplate : ''
      const selectedTemplate = PORTFOLIO_TEMPLATES.includes(data.templateChoice)
        ? data.templateChoice
        : ''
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
      const generated = aiResult.data
      const generatedBio = typeof generated?.aboutMe === 'string' ? generated.aboutMe.trim() : ''
      const seoTitle = typeof generated?.seoTitle === 'string' ? generated.seoTitle.trim() : ''
      const metaDescription = typeof generated?.metaDescription === 'string'
        ? generated.metaDescription.trim()
        : ''
      const seoKeywords = normalizeTechStack(generated?.seoKeywords).slice(0, 10)

      if (
        !generatedBio ||
        typeof generated?.headline !== 'string' ||
        !generated.headline.trim() ||
        !generated.themeConfig ||
        !seoTitle ||
        !metaDescription ||
        !seoKeywords.length
      ) {
        throw new Error('The AI did not return a complete portfolio. Please try again.')
      }

      const aiTemplate = PORTFOLIO_TEMPLATES.includes(generated.themeConfig.template)
        ? generated.themeConfig.template
        : 'modern'
      const template = selectedTemplate || (
        previousTemplate && aiTemplate === previousTemplate
          ? PORTFOLIO_TEMPLATES[(PORTFOLIO_TEMPLATES.indexOf(previousTemplate) + 1) % PORTFOLIO_TEMPLATES.length]
          : aiTemplate
      )
      const generatedThemeConfig = data.templateChoice === 'ai'
        ? generatedAiStyle
        : { ...generated.themeConfig, template }
      const generatedProjects = projects.map((project, index) => ({
        ...project,
        optimizedDescription: generated.projectDescriptions?.[index]
          || project.optimizedDescription
          || project.description,
      }))
      const generatedSkills = normalizeTechStack(generatedProjects.flatMap((project) => project.techStack))
        .map((name) => ({ name, category: 'Other' }))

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
          metaTitle: seoTitle,
          metaDescription: metaDescription.slice(0, 160),
          keywords: seoKeywords,
        },
        projects: generatedProjects,
      })

      if (!result.data?.slug) {
        throw new Error('The server did not return a portfolio URL.')
      }

      let generatedProjectIndex = 0
      const savedState = {
        ...data,
        aiStyle: generatedAiStyle,
        about: generatedBio,
        themeConfig: generatedThemeConfig,
        projects: data.projects.map((project) => {
          if (!project.name?.trim()) return project
          const generatedProject = generatedProjects[generatedProjectIndex]
          generatedProjectIndex += 1
          return {
            ...project,
            optimizedDescription: generatedProject?.optimizedDescription || project.optimizedDescription,
          }
        }),
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(savedState))
      localStorage.setItem(LAST_TEMPLATE_KEY, generatedThemeConfig.template)
      localStorage.removeItem(DRAFT_KEY)
      setSaveStatus('saved')
      navigate(`/portfolio/${encodeURIComponent(result.data.slug)}`)
    } catch (error) {
      setActionFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not build the portfolio.',
      })
    } finally {
      setPendingAction('')
    }
  }

  return {
    generateAiStyle,
    optimizeProjectDescription,
    generateAbout,
    buildPortfolio,
  }
}
