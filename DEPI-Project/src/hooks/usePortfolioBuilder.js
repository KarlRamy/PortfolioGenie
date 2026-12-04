import { useEffect, useRef, useState } from 'react'
import { requestApi } from '../services/portfolioApi.js'
import {
  DRAFT_KEY,
  LAST_TEMPLATE_KEY,
  SAVE_KEY,
  createEmptyProject,
  initialState,
  readPortfolioState,
} from '../utils/portfolioBuilder.js'

export default function usePortfolioBuilder() {
  const [data, setData] = useState(readPortfolioState)
  const [saveStatus, setSaveStatus] = useState(() =>
    localStorage.getItem(DRAFT_KEY) ? 'draft-saved' : 'saved',
  )
  const [pendingAction, setPendingAction] = useState('')
  const [actionFeedback, setActionFeedback] = useState(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return undefined
    }

    setSaveStatus('saving-draft')
    const timer = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
      setSaveStatus('draft-saved')
    }, 500)

    return () => clearTimeout(timer)
  }, [data])

  const saveChanges = () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
    localStorage.removeItem(DRAFT_KEY)
    setSaveStatus('saved')
  }

  const startOver = () => {
    const confirmed = window.confirm(
      'Clear all portfolio data saved in this browser and start again from GitHub username entry? This will not delete a portfolio already built online.',
    )
    if (!confirmed) return

    try {
      localStorage.removeItem(DRAFT_KEY)
      localStorage.removeItem(SAVE_KEY)
      localStorage.removeItem(LAST_TEMPLATE_KEY)
      setData(initialState())
      setSaveStatus('saved')
      setActionFeedback({
        type: 'success',
        message: 'Your form data was cleared. Start again by entering a GitHub username.',
      })
    } catch (error) {
      setActionFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not clear the saved form data.',
      })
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

  const runRequest = async (action, path, body, onSuccess, successMessage) => {
    setPendingAction(action)
    setActionFeedback(null)

    try {
      const result = await requestApi(path, body)
      if (onSuccess) onSuccess(result)
      setActionFeedback({
        type: 'success',
        message: typeof successMessage === 'function' ? successMessage(result) : successMessage,
      })
    } catch (error) {
      setActionFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'The request failed.',
      })
    } finally {
      setPendingAction('')
    }
  }

  const getStatusLabel = () => {
    if (saveStatus === 'saving-draft') return 'Saving draft...'
    if (saveStatus === 'draft-saved') return 'Draft saved'
    return 'All changes saved'
  }

  return {
    data,
    setData,
    saveStatus,
    setSaveStatus,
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
  }
}
