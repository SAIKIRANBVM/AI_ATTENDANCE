import { useReducer, useState, useCallback, useEffect } from "react"
import { toast } from "sonner"
import { useAuth } from "@/contexts/AuthContext"
import { setAuthToken } from "@/lib/axios"
import alertsService from "@/services/alerts.service"
import { useDebounce } from "@/pages/dashboard-utils"
import {
  type AnalysisData,
  type AlertNotification,
  type FilterState,
  type SchoolOption,
  type GradeOption,
  type DistrictOption,
  initialState,
} from "@/pages/dashboard-types"
import {
  processDistrictCode,
  extractSchoolCode,
  createSearchCriteria,
  extractErrorMessage,
  generateDistrictSchoolRisks,
  getRiskLevel,
} from "@/pages/dashboard-utils"
import { appReducer } from "@/pages/dashboard-utils"

export const useIntelligenceDashboard = () => {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const [insightsExpanded, setInsightsExpanded] = useState(true)
  const [recommendationsExpanded, setRecommendationsExpanded] = useState(true)
  const [notificationHistory, setNotificationHistory] = useState<AlertNotification[]>([])
  const { token, ready } = useAuth()
  const authReady = ready && !!token

  // Debounced filters
  const debouncedDistrict = useDebounce(state.filters.district, 150)
  const debouncedSchool = useDebounce(state.filters.school, 150)
  const debouncedGrade = useDebounce(state.filters.grade, 150)

  // Load notification preference from localStorage
  useEffect(() => {
    const savedPreference = localStorage.getItem("notifications-enabled")
    if (savedPreference !== null) {
      dispatch({
        type: "SET_UI",
        payload: { notificationsEnabled: JSON.parse(savedPreference) },
      })
    }
  }, [])

  // Auth token effect
  useEffect(() => {
    setAuthToken(token)
  }, [authReady, token])

  // Handlers
  const handleToggleNotifications = useCallback((enabled: boolean) => {
    dispatch({
      type: "SET_UI",
      payload: { notificationsEnabled: enabled },
    })
    localStorage.setItem("notifications-enabled", JSON.stringify(enabled))
    toast[enabled ? "success" : "info"](enabled ? "Notifications enabled" : "Notifications disabled")
  }, [])

  const handleClearNotificationHistory = useCallback(() => {
    setNotificationHistory([])
  }, [])

  const handleSchoolClick = useCallback((schoolName: string) => {
    dispatch({ type: "SET_SELECTED_SCHOOL_FOR_GRADES", payload: schoolName })
    toast.info(`Viewing grade analysis for ${schoolName}`)
  }, [])

  const handleToggleFilters = useCallback(() => {
    dispatch({
      type: "SET_UI",
      payload: { showFilters: !state.ui.showFilters },
    })
  }, [state.ui.showFilters])

  // Data fetching functions
  const fetchInitialData = useCallback(async (): Promise<void> => {
    console.log("fetchInitialData called")
    dispatch({
      type: "SET_LOADING",
      payload: { isLoading: true, isProcessingAI: true },
    })
    dispatch({ type: "CLEAR_ERRORS" })

    if (state.loadTimer) {
      clearTimeout(state.loadTimer)
    }

    try {
      const filterOptionsRes = await alertsService.getFilterOptions()
      const { districts, schools, grades } = filterOptionsRes

      const formattedDistricts: DistrictOption[] = Array.isArray(districts)
        ? districts.map((d: any) => ({
            ...d,
            value: d.value.toString().replace(/^D/, ""),
            label: d.label,
          }))
        : []

      dispatch({
        type: "SET_OPTIONS",
        payload: {
          districtOptions: formattedDistricts,
          allSchoolOptions: schools || [],
        },
      })

      if (state.filters.district) {
        const filteredSchools = (schools || []).filter((s: SchoolOption) => s.district === state.filters.district)
        dispatch({
          type: "SET_OPTIONS",
          payload: { schoolOptions: filteredSchools },
        })

        if (state.filters.school) {
          const filteredGrades = (grades || []).filter((g: GradeOption) => g.school === state.filters.school)
          dispatch({
            type: "SET_OPTIONS",
            payload: { gradeOptions: filteredGrades },
          })
        }
      }

      const searchCriteria = {
        districtCode: "",
        gradeCode: "",
        schoolCode: "",
      }

      const analysisRes = await alertsService.getPredictionInsights(searchCriteria)
      dispatch({ type: "SET_ANALYSIS_DATA", payload: analysisRes })
      dispatch({ type: "SET_UI", payload: { isGlobalView: true } })
      dispatch({ type: "SET_LOADING", payload: { isInitialLoad: false } })

    } catch (err) {
      console.error("Error fetching initial data:", err)
      const timer = setTimeout(() => {
        fetchInitialData()
      }, 3000)
      dispatch({ type: "SET_LOAD_TIMER", payload: timer })
    } finally {
      dispatch({
        type: "SET_LOADING",
        payload: { isLoading: false, isProcessingAI: false },
      })
    }
  }, [state.loadTimer, state.filters.district, state.filters.school])

  const fetchSchoolsForDistrict = useCallback(
    async (district: string): Promise<void> => {
      if (!district) {
        dispatch({
          type: "SET_OPTIONS",
          payload: {
            schoolOptions: [],
            gradeOptions: [],
          },
        })
        dispatch({ type: "SET_FULL_DISTRICT_SCHOOL_LIST", payload: [] })
        return
      }

      try {
        dispatch({ type: "SET_LOADING", payload: { isProcessingAI: true } })

        const filteredSchools = await alertsService.getSchoolsByDistrict({
          district: district,
        })

        const schoolsWithKeys: SchoolOption[] = filteredSchools.map((school: any, index: number) => ({
          ...school,
          key: `school-${school.value}-${district}-${index}`,
          location_id: school.location_id || school.value.split("-").pop(),
          district: district,
        }))

        dispatch({
          type: "SET_OPTIONS",
          payload: {
            schoolOptions: schoolsWithKeys,
            gradeOptions: [],
          },
        })
        dispatch({
          type: "SET_FULL_DISTRICT_SCHOOL_LIST",
          payload: schoolsWithKeys,
        })

        // Reset school and grade if current school is not valid for new district
        const currentSchoolValid =
          state.filters.school && schoolsWithKeys.some((s: SchoolOption) => s.value === state.filters.school)

        if (state.filters.school && !currentSchoolValid) {
          dispatch({
            type: "SET_FILTER",
            payload: { field: "school", value: "" },
          })
          dispatch({
            type: "SET_FILTER",
            payload: { field: "grade", value: "" },
          })
        }
      } catch (error) {
        console.error("Error fetching schools for district:", error)
        dispatch({
          type: "SET_OPTIONS",
          payload: { schoolOptions: [], gradeOptions: [] },
        })
        dispatch({ type: "SET_FULL_DISTRICT_SCHOOL_LIST", payload: [] })
        dispatch({
          type: "SET_FILTER",
          payload: { field: "school", value: "" },
        })
        dispatch({
          type: "SET_FILTER",
          payload: { field: "grade", value: "" },
        })
      } finally {
        dispatch({ type: "SET_LOADING", payload: { isProcessingAI: false } })
      }
    },
    [state.filters.school],
  )

  const fetchGradesForSchool = useCallback(
    async (school: string, district: string): Promise<void> => {
      if (!school || !district) {
        dispatch({
          type: "SET_OPTIONS",
          payload: { gradeOptions: [] },
        })
        return
      }

      try {
        dispatch({ type: "SET_LOADING", payload: { isProcessingAI: true } })

        dispatch({
          type: "SET_OPTIONS",
          payload: {
            gradeOptions: [
              {
                value: "loading",
                label: "Loading grades...",
                school,
                district,
              },
            ],
          },
        })

        const schoolCode = extractSchoolCode(school)
        const gradesData = await alertsService.getGradesBySchool({
          school: school,
          district: district,
        })

        const formattedGrades: GradeOption[] = gradesData.map((g: any) => ({
          value: g.value.toString(),
          label: g.label || `Grade ${g.value}`,
          school: school,
          district: district,
        }))

        dispatch({
          type: "SET_OPTIONS",
          payload: { gradeOptions: formattedGrades },
        })

        if (state.filters.grade && !formattedGrades.some((g) => g.value === state.filters.grade)) {
          dispatch({
            type: "SET_FILTER",
            payload: { field: "grade", value: "" },
          })
        }
      } catch (error) {
        console.error("Error fetching grades:", error)
        if (school === state.filters.school) {
          dispatch({
            type: "SET_OPTIONS",
            payload: { gradeOptions: [] },
          })
          dispatch({
            type: "SET_FILTER",
            payload: { field: "grade", value: "" },
          })
        }
      } finally {
        dispatch({ type: "SET_LOADING", payload: { isProcessingAI: false } })
      }
    },
    [state.filters.grade, state.filters.school],
  )

  const fetchAnalysisData = useCallback(async (): Promise<AnalysisData | undefined> => {
    if (!debouncedDistrict && !debouncedSchool && !debouncedGrade) {
      return undefined
    }

    dispatch({
      type: "SET_LOADING",
      payload: { isLoading: true, isProcessingAI: true },
    })
    dispatch({ type: "CLEAR_ERRORS" })
    dispatch({ type: "SET_UI", payload: { isGlobalView: false } })

    try {
      const searchCriteria = {
        districtCode: debouncedDistrict ? processDistrictCode(debouncedDistrict) : "",
        gradeCode: debouncedGrade || "",
        schoolCode: debouncedSchool ? extractSchoolCode(debouncedSchool) : "",
      }

      const analysisData = await alertsService.getPredictionInsights(searchCriteria)
      dispatch({ type: "SET_ANALYSIS_DATA", payload: analysisData })
      dispatch({ type: "CLEAR_ERRORS" })
      return analysisData
    } catch (err: any) {
      console.error("Error fetching analysis:", err)
      const errorMessage = extractErrorMessage(err)
      dispatch({
        type: "SET_ERROR",
        payload: { generalError: errorMessage },
      })
      throw err
    } finally {
      dispatch({
        type: "SET_LOADING",
        payload: { isLoading: false, isProcessingAI: false },
      })
    }
  }, [debouncedDistrict, debouncedSchool, debouncedGrade])

  const handleDownloadReport = useCallback(
    async (reportType: string): Promise<void> => {
      try {
        dispatch({
          type: "SET_LOADING",
          payload: { isDownloadingReport: true, isProcessingAI: true },
        })
        dispatch({ type: "SET_ERROR", payload: { downloadError: null } })

        const downloadCriteria = {
          ...createSearchCriteria(state.filters),
          reportType: reportType,
        }

        const blob = await alertsService.downloadReport(reportType, downloadCriteria)
        const filename = alertsService.generateReportFilename(reportType)
        alertsService.triggerDownload(blob, filename)
        toast.success("Report downloaded successfully!")
      } catch (err: any) {
        console.error("Error in downloadReport:", err)
        const errorMessage = extractErrorMessage(err)
        dispatch({
          type: "SET_ERROR",
          payload: {
            downloadError: `Error downloading report: ${errorMessage}`,
          },
        })
        toast.error("Failed to download report")
      } finally {
        dispatch({
          type: "SET_LOADING",
          payload: { isDownloadingReport: false, isProcessingAI: false },
        })
      }
    },
    [state.filters],
  )

  const resetFiltersAndFetchGlobal = useCallback(async (): Promise<void> => {
    try {
      dispatch({
        type: "SET_LOADING",
        payload: { isLoading: true, isProcessingAI: true },
      })
      dispatch({ type: "CLEAR_ERRORS" })

      dispatch({ type: "RESET_FILTERS" })

      if (state.analysisData && state.ui.isGlobalView) {
        dispatch({ type: "SET_ANALYSIS_DATA", payload: state.analysisData })
        dispatch({ type: "CLEAR_ERRORS" })
        toast.success("Filters reset to global view")

        dispatch({
          type: "SET_LOADING",
          payload: { isLoading: false, isProcessingAI: false },
        })
        return
      }

      const searchCriteria = {
        districtCode: "",
        gradeCode: "",
        schoolCode: "",
      }

      const analysisData = await alertsService.getPredictionInsights(searchCriteria)
      dispatch({ type: "SET_ANALYSIS_DATA", payload: analysisData })
      dispatch({ type: "CLEAR_ERRORS" })
      toast.success("Filters reset to global view")
    } catch (err: any) {
      console.error("Error in resetFiltersAndFetchGlobal:", err)
      const errorMessage = extractErrorMessage(err)
      dispatch({
        type: "SET_ERROR",
        payload: { generalError: errorMessage },
      })
      toast.error("Failed to reset filters")
    } finally {
      dispatch({
        type: "SET_LOADING",
        payload: { isLoading: false, isProcessingAI: false },
      })
    }
  }, [state.analysisData, state.ui.isGlobalView])

  const fetchGradeRisks = useCallback(async () => {
    // Temporarily disable grade risks API calls due to 404 errors
    // TODO: Re-enable when backend endpoint is available
    dispatch({ type: "SET_GRADE_RISKS", payload: [] })
    dispatch({ type: "SET_GRADE_RISKS_LOADING", payload: false })
    dispatch({ type: "SET_GRADE_RISKS_ERROR", payload: null })
    return

    /* Original implementation - commented out due to API 404 errors
    const { district, school } = state.filters
    const selectedSchool = state.selectedSchoolForGrades
    const schoolForGrades = selectedSchool || school

    if (!district && !schoolForGrades && !state.ui.isGlobalView) {
      dispatch({ type: "SET_GRADE_RISKS", payload: [] })
      return
    }

    try {
      dispatch({ type: "SET_GRADE_RISKS_LOADING", payload: true })
      dispatch({ type: "SET_GRADE_RISKS_ERROR", payload: null })

      const response = await alertsService.getGradeRisks(district, schoolForGrades || "")
      const gradeRisks = response.grades.map((grade: any) => ({
        grade: grade.grade,
        risk_percentage: grade.risk_percentage,
        student_count: grade.student_count,
      }))

      dispatch({ type: "SET_GRADE_RISKS", payload: gradeRisks })
    } catch (error) {
      console.error("Error fetching grade risks:", error)
      dispatch({
        type: "SET_GRADE_RISKS_ERROR",
        payload: "Failed to load grade risk data",
      })
    } finally {
      dispatch({ type: "SET_GRADE_RISKS_LOADING", payload: false })
    }
    */
  }, [state.filters.district, state.filters.school, state.selectedSchoolForGrades, state.ui.isGlobalView])

  // Filter change handler
  const handleFilterChange = useCallback(
    (field: keyof FilterState, value: string) => {
      if (field === "district" && value !== state.filters.district) {
        dispatch({ type: "SET_FILTER", payload: { field: "district", value } })
        dispatch({
          type: "SET_FILTER",
          payload: { field: "school", value: "" },
        })
        dispatch({
          type: "SET_FILTER",
          payload: { field: "grade", value: "" },
        })
        dispatch({ type: "SET_SELECTED_SCHOOL_FOR_GRADES", payload: null })

        dispatch({
          type: "SET_OPTIONS",
          payload: { schoolOptions: [], gradeOptions: [] },
        })
      } else if (field === "school" && value !== state.filters.school) {
        dispatch({ type: "SET_FILTER", payload: { field: "school", value } })
        dispatch({
          type: "SET_FILTER",
          payload: { field: "grade", value: "" },
        })
        dispatch({ type: "SET_SELECTED_SCHOOL_FOR_GRADES", payload: null })

        dispatch({
          type: "SET_OPTIONS",
          payload: { gradeOptions: [] },
        })
      } else {
        dispatch({ type: "SET_FILTER", payload: { field, value } })
      }
    },
    [state.filters.district, state.filters.school],
  )

  // Generate district school risks when analysis data, district, or grade changes
  useEffect(() => {
    if (state.analysisData && state.filters.district) {
      const fullList = state.fullDistrictSchoolList
      const bySchool = state.analysisData.intelligenceNotifications?.bySchool || []
      const risks = fullList.map((school) => {
        const found = bySchool.find(
          (s) => s.school.toLowerCase().trim() === (school.label || school.value).toLowerCase().trim(),
        )
        const studentCount = found ? found.count || 0 : 0
        return {
          schoolName: school.label || school.value,
          riskPercentage: 0,
          riskLevel: getRiskLevel(studentCount),
          studentCount,
          district: school.district || state.filters.district,
        }
      })
      dispatch({ type: "SET_DISTRICT_SCHOOL_RISKS", payload: risks })
    } else if (state.ui.isGlobalView && state.analysisData) {
      const globalSchoolRisks = generateDistrictSchoolRisks(state.analysisData, "All Districts")
      dispatch({
        type: "SET_DISTRICT_SCHOOL_RISKS",
        payload: globalSchoolRisks,
      })
    } else {
      dispatch({ type: "SET_DISTRICT_SCHOOL_RISKS", payload: [] })
    }
  }, [
    state.analysisData,
    state.filters.district,
    state.filters.grade,
    state.fullDistrictSchoolList,
    state.ui.isGlobalView,
  ])

  // Effects for data fetching
  useEffect(() => {
    if (authReady) {
      fetchInitialData()
    }
    return () => {
      if (state.loadTimer) {
        clearTimeout(state.loadTimer)
      }
    }
  }, [authReady, state.loadTimer])

  useEffect(() => {
    fetchSchoolsForDistrict(debouncedDistrict)
  }, [debouncedDistrict, fetchSchoolsForDistrict])

  useEffect(() => {
    if (debouncedSchool && debouncedDistrict) {
      fetchGradesForSchool(debouncedSchool, debouncedDistrict)
    } else {
      dispatch({
        type: "SET_OPTIONS",
        payload: { gradeOptions: [] },
      })
      if (state.filters.grade) {
        dispatch({
          type: "SET_FILTER",
          payload: { field: "grade", value: "" },
        })
      }
    }
  }, [debouncedSchool, debouncedDistrict, fetchGradesForSchool])

  useEffect(() => {
    if (debouncedDistrict || debouncedSchool || debouncedGrade) {
      fetchAnalysisData()
    }
  }, [debouncedDistrict, debouncedSchool, debouncedGrade, fetchAnalysisData])

  useEffect(() => {
    fetchGradeRisks()
  }, [fetchGradeRisks])

  return {
    state,
    insightsExpanded,
    setInsightsExpanded,
    recommendationsExpanded,
    setRecommendationsExpanded,
    notificationHistory,
    handleToggleNotifications,
    handleClearNotificationHistory,
    handleSchoolClick,
    handleToggleFilters,
    handleFilterChange,
    handleDownloadReport,
    resetFiltersAndFetchGlobal,
  }
}
