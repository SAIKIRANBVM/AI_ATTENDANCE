import React from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { type AnalysisData } from "../pages/dashboard-types"

interface ChartsSectionProps {
  analysisData: AnalysisData
}

const ChartsSection: React.FC<ChartsSectionProps> = ({ analysisData }) => {
  const barChartData = [
    {
      name: "Tier 1",
      students: analysisData.summaryStatistics.tier1Students,
      color: "#10b981",
    },
    {
      name: "Tier 2",
      students: analysisData.summaryStatistics.tier2Students,
      color: "#f59e0b",
    },
    {
      name: "Tier 3",
      students: analysisData.summaryStatistics.tier3Students,
      color: "#f97316",
    },
    {
      name: "Tier 4",
      students: analysisData.summaryStatistics.tier4Students,
      color: "#ef4444",
    },
  ]

  const pieChartData = [
    {
      name: "Low Risk (Tier 1)",
      value: analysisData.summaryStatistics.tier1Students,
      color: "#10b981",
    },
    {
      name: "Medium Risk (Tier 2)",
      value: analysisData.summaryStatistics.tier2Students,
      color: "#f59e0b",
    },
    {
      name: "High Risk (Tier 3)",
      value: analysisData.summaryStatistics.tier3Students,
      color: "#f97316",
    },
    {
      name: "Critical Risk (Tier 4)",
      value: analysisData.summaryStatistics.tier4Students,
      color: "#ef4444",
    },
  ].filter((item) => item.value > 0)

  const pieColors = [
    { color: "#10b981" }, // Tier 1 - Green
    { color: "#f59e0b" }, // Tier 2 - Yellow
    { color: "#f97316" }, // Tier 3 - Orange
    { color: "#ef4444" }  // Tier 4 - Red
  ]

  const barColors = [
    { color: "#10b981" }, 
    { color: "#f59e0b" }, 
    { color: "#f97316" }, 
    { color: "#ef4444" }
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Tier Distribution Chart */}
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">📊 Attendance Tier Distribution</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barChartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                formatter={(value: number) => [value.toLocaleString(), "Students"]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                }}
              />
              <Bar dataKey="students" fill="#8884d8" radius={[4, 4, 0, 0]} animationDuration={1000}>
                {barColors.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Risk Distribution Pie Chart */}
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">📈 Risk Level Distribution</CardTitle>
        </CardHeader>
        <CardContent className="h-96 flex items-center justify-center p-4">
          <div className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name, value }) => {
                    const RADIAN = Math.PI / 180;
                    const radius = innerRadius + (outerRadius - innerRadius) * 1.4; // Increased radius for labels
                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                    const y = cy + radius * Math.sin(-midAngle * RADIAN);
                    const isRightSide = x > cx;
                    const labelX = x + (isRightSide ? 10 : -10); // Add more padding on the sides

                    return (
                      <g transform={`translate(${labelX},${y})`}>
                        <foreignObject
                          width="120"
                          height="40"
                          x={isRightSide ? 0 : -120}
                          y={-10}
                          style={{ overflow: 'visible' }}
                        >
                          <div
                            style={{
                              fontSize: '11px',
                              fontWeight: 500,
                              color: '#374151',
                              whiteSpace: 'normal',
                              lineHeight: '1.2',
                              textAlign: isRightSide ? 'left' : 'right',
                              width: '100%',
                              wordBreak: 'break-word'
                            }}
                          >
                            {`${name}: ${value.toLocaleString()}`}
                          </div>
                        </foreignObject>
                      </g>
                    );
                  }}
                  outerRadius={60}
                  innerRadius={30}
                  fill="#8884d8"
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                  paddingAngle={2}
                >
                  {pieColors.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [
                    value.toLocaleString(),
                    name.split(':')[0] // Only show the risk level name in tooltip
                  ]}
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "12px",
                    maxWidth: '200px',
                    whiteSpace: 'normal',
                    textAlign: 'center',
                    padding: '8px'
                  }}
                  itemStyle={{ padding: '2px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ChartsSection
