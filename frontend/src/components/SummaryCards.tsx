import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { type AnalysisData } from "../pages/dashboard-types"

interface SummaryCardsProps {
  analysisData: AnalysisData
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ analysisData }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card className="border-l-4 border-blue-400 bg-blue-50 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-800">
            {analysisData.summaryStatistics.totalStudents.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-green-400 bg-green-50 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Tier 1 (≥95%)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-800">
            {analysisData.summaryStatistics.tier1Students.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-yellow-400 bg-yellow-50 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Tier 2 (90-95%)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-800">
            {analysisData.summaryStatistics.tier2Students.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-orange-400 bg-orange-50 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Tier 3 (80-90%)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-800">
            {analysisData.summaryStatistics.tier3Students.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="border-l-4 border-red-400 bg-red-50 hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Tier 4 (&lt;80%)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-800">
            {analysisData.summaryStatistics.tier4Students.toLocaleString()}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default SummaryCards
