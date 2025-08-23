import React from "react"
import { ChevronUp, ChevronDown, Target } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { type AnalysisData } from "../pages/dashboard-types"
import { categorizeRecommendations, formatTextWithHighlights } from "../pages/dashboard-utils"

interface RecommendationsSectionProps {
  analysisData: AnalysisData
  isExpanded: boolean
  onToggleExpanded: () => void
}

const RecommendationsSection: React.FC<RecommendationsSectionProps> = ({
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
            <Target className="w-5 h-5 text-green-600" />🎯 AI Recommendations
          </CardTitle>
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="space-y-4">
          {categorizeRecommendations(analysisData.recommendations).map((category, index) => (
            <div key={index} className={`p-4 rounded-lg border-2 ${category.color}`}>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <span>{category.icon}</span>
                {category.priority} Priority Recommendations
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
                    <div className="ml-4">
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

export default RecommendationsSection
