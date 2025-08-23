import React from "react"
import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { type AppState } from "@/pages/dashboard-types"
import { AIProcessingAnimation, LoadingSkeletonCards, ReportDownloadingModal } from "@/pages/ui-components"

interface DashboardLayoutProps {
  state: AppState
  children: React.ReactNode
  sidebar: React.ReactNode
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ state, children, sidebar }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Report Downloading Modal */}
      {state.loading.isDownloadingReport && <ReportDownloadingModal />}

      <div className="flex flex-col lg:flex-row gap-6 p-6">
        {/* Filters Sidebar */}
        <div className={`${state.ui.showFilters ? "block" : "hidden"} lg:block transition-all duration-300`}>
          {sidebar}
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Loading State */}
          {state.loading.isInitialLoad && (
            <div className="space-y-6">
              <AIProcessingAnimation isProcessing={true} message="Loading dashboard data..." type="loading" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <LoadingSkeletonCards />
              </div>
            </div>
          )}

          {/* Error State */}
          {state.errors.generalError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{state.errors.generalError}</AlertDescription>
            </Alert>
          )}

          {/* Main Dashboard Content */}
          {!state.loading.isInitialLoad && state.analysisData && children}
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout
