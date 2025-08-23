import React from "react"
import { ChevronUp, ChevronDown, Brain } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { type AnalysisData } from "../pages/dashboard-types"
import { categorizeInsights, formatTextWithHighlights } from "../pages/dashboard-utils"

interface InsightsSectionProps {
  analysisData: AnalysisData
  isExpanded: boolean
  onToggleExpanded: () => void
}

const InsightsSection: React.FC<InsightsSectionProps> = ({
  analysisData,
  isExpanded,
  onToggleExpanded,
}) => {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardHeader
        className="cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={onToggleExpanded}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-600" />🧠 AI-Powered Insights
          </CardTitle>
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="space-y-4">
          {categorizeInsights(analysisData.keyInsights).map((category, index) => (
            <div key={index} className={`p-4 rounded-lg border-2 ${category.color}`}>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <span>{category.icon}</span>
                {category.category}
              </h4>
              <div className="space-y-2">
                {category.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex items-start justify-between">
                    <div className="flex-1">
                      <div
                        className="text-sm"
                        dangerouslySetInnerHTML={{
                          __html: formatTextWithHighlights(item.text),
                        }}
                      />
                    </div>
                    <div className="ml-4 flex items-center space-x-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          item.priority === "HIGH"
                            ? "bg-red-100 text-red-800"
                            : item.priority === "MEDIUM"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {item.priority}
                      </span>
                      <span className="text-xs text-gray-500">{item.confidence}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  )
}

export default InsightsSection
