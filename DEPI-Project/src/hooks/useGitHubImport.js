import { createEmptyProject } from '../utils/portfolioBuilder.js'

export default function useGitHubImport({
  data,
  setData,
  runRequest,
  setActionFeedback,
}) {
  const analyzeProfile = () => {
    const username = data.githubUsername.trim()
    if (!username) {
      setActionFeedback({ type: 'error', message: 'Enter a GitHub username first.' })
      return
    }

    runRequest(
      'github',
      `/api/github/${encodeURIComponent(username)}`,
      undefined,
      (result) => {
        const latestRepos = (Array.isArray(result.repos) ? [...result.repos] : [])
          .sort((a, b) =>
            (Date.parse(b.updated_at || '') || 0) - (Date.parse(a.updated_at || '') || 0),
          )
          .slice(0, 3)
        const importedProjects = latestRepos.map((repo) => {
          const repoId = repo.id ?? repo.html_url ?? repo.name
          const projectId = `github-${repoId}`
          const existingProject = data.projects.find((project) => project.id === projectId)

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
      },
      (result) => {
        const importedCount = Math.min(Array.isArray(result.repos) ? result.repos.length : 0, 3)
        return importedCount
          ? `Imported the ${importedCount} most recently updated repositories. Add or edit projects in the next step.`
          : `No public repositories found for ${username}. You can add projects manually in the next step.`
      },
    )
  }

  return { analyzeProfile }
}
