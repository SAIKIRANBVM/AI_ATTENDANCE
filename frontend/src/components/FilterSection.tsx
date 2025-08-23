import React from "react"
import { Download, FileText, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  type DistrictOption,
  type SchoolOption,
  type GradeOption,
  type FilterState,
  type AppState,
} from "../pages/dashboard-types"
import { createOptionKey } from "../pages/dashboard-utils"

interface FilterSectionProps {
  state: AppState
  onFilterChange: (field: keyof FilterState, value: string) => void
  onResetFilters: () => void
  onDownloadReport: (reportType: string) => void
}

const FilterSection: React.FC<FilterSectionProps> = ({
  state,
  onFilterChange,
  onResetFilters,
  onDownloadReport,
}) => {
  return (
    <div className="w-full lg:w-64 p-4 bg-white shadow rounded-md h-fit sticky top-4">
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1" htmlFor="district-select">
          District
        </label>
        <select
          id="district-select"
          value={state.filters.district}
          onChange={(e) => onFilterChange("district", e.target.value)}
          className="w-full p-2 border rounded text-sm bg-white"
          style={{
            borderColor: "#C0D5DE",
            borderWidth: "1.6px",
          }}
          disabled={state.loading.isInitialLoad || state.loading.isProcessingAI}
          aria-label="Select district"
        >
          <option value="">Select District</option>
          {state.options.districtOptions.map((d, index) => (
            <option key={createOptionKey("district", d.value, index)} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1" htmlFor="school-select">
          School
        </label>
        <select
          id="school-select"
          value={state.filters.school}
          onChange={(e) => onFilterChange("school", e.target.value)}
          className="w-full p-2 border rounded text-sm bg-white disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            borderColor: "#C0D5DE",
            borderWidth: "1.6px",
          }}
          disabled={!state.filters.district || state.options.schoolOptions.length === 0 || state.loading.isProcessingAI}
          aria-label="Select school"
        >
          <option value="">
            {!state.filters.district
              ? "Select District First"
              : state.options.schoolOptions.length === 0
                ? "No Schools Available"
                : "Select School"}
          </option>
          {state.options.schoolOptions.map((s, index) => (
            <option key={createOptionKey("school", s.value, index, s.district)} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-1" htmlFor="grade-select">
          Grade
        </label>
        <select
          id="grade-select"
          value={state.filters.grade}
          onChange={(e) => onFilterChange("grade", e.target.value)}
          className="w-full p-2 border rounded text-sm bg-white disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            borderColor: "#C0D5DE",
            borderWidth: "1.6px",
          }}
          disabled={!state.filters.school || state.options.gradeOptions.length === 0 || state.loading.isProcessingAI}
          aria-label="Select grade"
        >
          <option value="">
            {!state.filters.school
              ? "Select School First"
              : state.options.gradeOptions.length === 0
                ? "No Grades Available"
                : "Select Grade"}
          </option>
          {state.options.gradeOptions.map((g, index) => (
            <option key={createOptionKey("grade", g.value, index, g.school)} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Button
          onClick={onResetFilters}
          variant="outline"
          disabled={state.loading.isLoading || state.loading.isProcessingAI}
          className="w-full bg-transparent"
        >
          {state.loading.isProcessingAI ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Loading...
            </>
          ) : (
            "Reset to Global View"
          )}
        </Button>
      </div>

      {/* Report Download Dropdown */}
      <div className="mt-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={state.loading.isDownloadingReport}
              className="w-full bg-transparent"
            >
              {state.loading.isDownloadingReport ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Download Report
                </>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-full">
            <DropdownMenuItem
              onClick={() => onDownloadReport("summary")}
              disabled={state.loading.isDownloadingReport}
            >
              <FileText className="w-4 h-4 mr-2" />
              Summary Report
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDownloadReport("detailed")}
              disabled={state.loading.isDownloadingReport}
            >
              <FileText className="w-4 h-4 mr-2" />
              Detailed Report
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDownloadReport("tier1")}
              disabled={state.loading.isDownloadingReport}
            >
              <FileText className="w-4 h-4 mr-2" />
              Tier 1 Report
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDownloadReport("tier2")}
              disabled={state.loading.isDownloadingReport}
            >
              <FileText className="w-4 h-4 mr-2" />
              Tier 2 Report
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDownloadReport("tier3")}
              disabled={state.loading.isDownloadingReport}
            >
              <FileText className="w-4 h-4 mr-2" />
              Tier 3 Report
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDownloadReport("tier4")}
              disabled={state.loading.isDownloadingReport}
            >
              <FileText className="w-4 h-4 mr-2" />
              Tier 4 Report
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Real-time filter status indicator */}
      {state.loading.isProcessingAI && (
        <div className="mt-4 p-2 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center space-x-2 text-blue-700">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span className="text-xs">Updating data...</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default FilterSection
