"use client"

import React from "react"
import { useIntelligenceDashboard } from "@/hooks/useIntelligenceDashboard"
import DashboardLayout from "@/components/DashboardLayout"
import DashboardContent from "@/components/DashboardContent"
import DashboardHeader from "@/components/DashboardHeader"
import FilterSection from "@/components/FilterSection"


const IntelligenceDashboard: React.FC = () => {
  const {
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
  } = useIntelligenceDashboard()

  return (
    <>
      <DashboardHeader
        showFilters={state.ui.showFilters}
        notificationsEnabled={state.ui.notificationsEnabled}
        notificationHistory={notificationHistory}
        onToggleFilters={handleToggleFilters}
        onToggleNotifications={handleToggleNotifications}
        onClearNotificationHistory={handleClearNotificationHistory}
      />

      <DashboardLayout
        state={state}
        sidebar={
          <FilterSection
            state={state}
            onFilterChange={handleFilterChange}
            onResetFilters={resetFiltersAndFetchGlobal}
            onDownloadReport={handleDownloadReport}
          />
        }

      >
        <DashboardContent
          state={state}
          insightsExpanded={insightsExpanded}
          recommendationsExpanded={recommendationsExpanded}
          onToggleInsights={() => setInsightsExpanded(!insightsExpanded)}
          onToggleRecommendations={() => setRecommendationsExpanded(!recommendationsExpanded)}
          onToggleNotifications={handleToggleNotifications}
          onSchoolClick={handleSchoolClick}
        />
      </DashboardLayout>
    </>
  )
}

export default IntelligenceDashboard
