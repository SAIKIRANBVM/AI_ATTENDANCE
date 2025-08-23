import React from "react"
import { type AppState } from "@/pages/dashboard-types"
import { GlobalRiskOverviewCard } from "@/pages/ui-components"
import SummaryCards from "./SummaryCards"
import ChartsSection from "./ChartsSection"
import IntelligenceNotifications from "./IntelligenceNotifications"
import InsightsSection from "./InsightsSection"
import RecommendationsSection from "./RecommendationsSection"
import { WhatIfSimulation } from "@/pages/what-if-simulation"
import { GradeRiskTable, DistrictSchoolsRiskTable } from "@/pages/data-tables"

interface DashboardContentProps {
  state: AppState
  insightsExpanded: boolean
  recommendationsExpanded: boolean
  onToggleInsights: () => void
  onToggleRecommendations: () => void
  onToggleNotifications: (enabled: boolean) => void
  onSchoolClick: (schoolName: string) => void
}

const DashboardContent: React.FC<DashboardContentProps> = ({
  state,
  insightsExpanded,
  recommendationsExpanded,
  onToggleInsights,
  onToggleRecommendations,
  onToggleNotifications,
  onSchoolClick,
}) => {
  return (
    <div className="space-y-6">
      {/* Global Risk Overview */}
      {state.ui.isGlobalView && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">📊 Global Overview</h2>
          <GlobalRiskOverviewCard analysisData={state.analysisData!} />
        </div>
      )}

      {/* Summary Statistics Cards */}
      <SummaryCards analysisData={state.analysisData!} />

      {/* Charts Section */}
      <ChartsSection analysisData={state.analysisData!} />

      {/* Intelligence & Notifications */}
      <IntelligenceNotifications
        data={state.analysisData!}
        notificationsEnabled={state.ui.notificationsEnabled}
        onToggleNotifications={onToggleNotifications}
      />

      {/* AI Insights Section */}
      <InsightsSection
        analysisData={state.analysisData!}
        isExpanded={insightsExpanded}
        onToggleExpanded={onToggleInsights}
      />

      {/* AI Recommendations Section */}
      <RecommendationsSection
        analysisData={state.analysisData!}
        isExpanded={recommendationsExpanded}
        onToggleExpanded={onToggleRecommendations}
      />

      {/* What-If Simulation */}
      <WhatIfSimulation analysisData={state.analysisData!} />

      {/* Analysis Tables */}
      <div className="space-y-6">
        {/* Grade Level Analysis */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            📊 Grade Level Analysis
          </h2>
          <GradeRiskTable
            gradeRisks={state.gradeRisks}
            isLoading={state.loading.isLoadingGradeRisks}
            error={state.errors.gradeRiskError}
            district={state.filters.district}
            school={state.filters.school}
            selectedSchool={state.selectedSchoolForGrades}
            isGlobalView={state.ui.isGlobalView}
            gradeFilter={state.filters.grade}
          />
        </div>

        {/* District Schools Analysis */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            🏫 District Schools Analysis
          </h2>
          <DistrictSchoolsRiskTable
            districtSchoolRisks={(() => {
              if (state.filters.district && state.fullDistrictSchoolList.length > 0) {
                const mapped = state.fullDistrictSchoolList.map((school) => {
                  const found = state.districtSchoolRisks.find(
                    (r) =>
                      r.schoolName.toLowerCase().trim() === (school.label || school.value).toLowerCase().trim(),
                  )
                  return {
                    schoolName: school.label || school.value,
                    riskPercentage: found ? found.riskPercentage : 0,
                    riskLevel: found ? found.riskLevel : "Low",
                    studentCount: found ? found.studentCount : 0,
                    district: school.district || state.filters.district,
                  }
                })
                if (state.filters.school) {
                  const selectedLabel =
                    state.options.schoolOptions.find((opt) => opt.value === state.filters.school)?.label ||
                    state.filters.school
                  return mapped.filter(
                    (s) => s.schoolName.toLowerCase().trim() === selectedLabel.toLowerCase().trim(),
                  )
                }
                return mapped
              }
              return state.districtSchoolRisks
            })()}
            isLoading={state.loading.isProcessingAI}
            error={null}
            district={state.filters.district}
            isGlobalView={state.ui.isGlobalView}
            onSchoolClick={onSchoolClick}
          />
        </div>
      </div>
    </div>
  )
}

export default DashboardContent
