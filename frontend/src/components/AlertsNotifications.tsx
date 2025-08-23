import React, { useState, useRef, useCallback, useEffect, useMemo } from "react"
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Info,
  Play,
  Pause,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast, Toaster } from "sonner"
import {
  type AnalysisData,
  type AlertNotification,
  type NotificationTemplate,
} from "../pages/dashboard-types"

interface AlertsNotificationsProps {
  data: AnalysisData | null
  notificationsEnabled: boolean
  onToggleNotifications: (enabled: boolean) => void
}

const AlertsNotifications: React.FC<AlertsNotificationsProps> = ({
  data,
  notificationsEnabled,
  onToggleNotifications,
}): JSX.Element | null => {
  const [notifications, setNotifications] = useState<AlertNotification[]>([])
  const [isPaused, setIsPaused] = useState(false)
  const notificationInterval = useRef<NodeJS.Timeout | null>(null)
  const currentNotificationIndex = useRef(0)

  // Helper function to get appropriate icon for each alert type
  const getAlertIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="h-4 w-4" />
      case "error":
        return <AlertCircle className="h-4 w-4" />
      case "success":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Info className="h-4 w-4" />
    }
  }

  // Function to show a single toast notification at the top only
  const showToast = (notification: AlertNotification): void => {
    // Only show notifications if enabled - NO exceptions for critical alerts
    if (!notificationsEnabled) return
    if (isPaused) return

    const toastOptions = {
      duration: 6000,
      position: "top-right" as const,
      action: {
        label: "Dismiss",
        onClick: () => {},
      },
    }

    switch (notification.type) {
      case "error":
        toast.error(notification.title, {
          ...toastOptions,
          description: notification.description,
        })
        break
      case "warning":
        toast.warning(notification.title, {
          ...toastOptions,
          description: notification.description,
        })
        break
      case "success":
        toast.success(notification.title, {
          ...toastOptions,
          description: notification.description,
        })
        break
      default:
        toast(notification.title, {
          ...toastOptions,
          description: notification.description,
        })
    }
  }

  // Notification templates that will be cycled through
  const notificationTemplates = useMemo<NotificationTemplate[]>(
    () => [
      {
        id: "low-attendance-students",
        title: "Low Attendance Alert",
        description: (data) => {
          if (!data.intelligenceNotifications) return "No attendance data available"
          return `${data.intelligenceNotifications.totalBelow60.toLocaleString()} students have predicted attendance below 60%`
        },
        type: "error" as const,
        isCritical: true,
      },
      {
        id: "district-risk",
        title: "District Risk Alert",
        description: (data) => {
          if (!data.intelligenceNotifications?.byDistrict?.length) return "No district data available"
          const highestRiskDistrict = data.intelligenceNotifications.byDistrict.sort((a, b) => b.count - a.count)[0]
          return `${
            highestRiskDistrict.district
          } has ${highestRiskDistrict.count.toLocaleString()} students below 60% attendance`
        },
        type: "warning" as const,
      },
      {
        id: "school-risk",
        title: "School Risk Alert",
        description: (data) => {
          if (!data.intelligenceNotifications?.bySchool?.length) return "No school data available"
          const highestRiskSchool = data.intelligenceNotifications.bySchool.sort((a, b) => b.count - a.count)[0]
          return `${
            highestRiskSchool.school
          } has ${highestRiskSchool.count.toLocaleString()} students below 60% attendance`
        },
        type: "warning" as const,
      },
      {
        id: "grade-risk",
        title: "Grade Level Risk Alert",
        description: (data) => {
          if (!data.intelligenceNotifications?.byGrade?.length) {
            return "No grade data available"
          }

          // Find the grade with the highest count of at-risk students
          const highestRisk = data.intelligenceNotifications.byGrade.reduce((prev, current) =>
            prev.count > current.count ? prev : current,
          )

          // Use either grade or grade_level property
          const grade = highestRisk.grade !== undefined ? highestRisk.grade : highestRisk.grade_level
          return `Grade ${grade} has the highest risk with ${highestRisk.count.toLocaleString()} students below 60% attendance`
        },
        type: "warning" as const,
      },
      {
        id: "total-students",
        title: "Total Attendance Overview",
        description: (data) => `Total Students: ${data.summaryStatistics.totalStudents?.toLocaleString() || "N/A"}`,
        type: "info" as const,
      },
      {
        id: "tier1-students",
        title: "Tier 1 Attendance (≥95%)",
        description: (data) => `${data.summaryStatistics.tier1Students?.toLocaleString() || "N/A"} students`,
        type: "success" as const,
      },
      {
        id: "tier4-students",
        title: "Tier 4 Attendance (<80%)",
        description: (data) => `${data.summaryStatistics.tier4Students?.toLocaleString() || "N/A"} students`,
        type: "error" as const,
        isCritical: true,
      },
    ],
    [],
  )

  // Function to get the next notification in the cycle
  const getNextNotification = useCallback(
    (data: AnalysisData): AlertNotification | null => {
      if (!data) return null

      const template = notificationTemplates[currentNotificationIndex.current % notificationTemplates.length]
      currentNotificationIndex.current++

      return {
        id: `${template.id}-${Date.now()}`,
        title: template.title,
        description: template.description(data),
        type: template.type,
        timestamp: new Date(),
        isCritical: template.isCritical || false,
      }
    },
    [notificationTemplates],
  )

  // Process data and generate notifications
  useEffect(() => {
    if (!data) {
      if (notificationInterval.current) {
        clearInterval(notificationInterval.current)
        notificationInterval.current = null
      }
      return
    }

    // Clear any existing interval
    if (notificationInterval.current) {
      clearInterval(notificationInterval.current)
    }

    // Only start notifications if enabled
    if (!notificationsEnabled) {
      return
    }

    // Initial notification
    const initialNotification = getNextNotification(data)
    if (initialNotification) {
      setNotifications((prev) => [...prev.slice(-9), initialNotification])
      showToast(initialNotification)
    }

    // Set up interval for recurring notifications (every 8-12 seconds)
    notificationInterval.current = setInterval(
      () => {
        if (notificationsEnabled && !isPaused) {
          const nextNotification = getNextNotification(data)
          if (nextNotification) {
            setNotifications((prev) => [...prev.slice(-9), nextNotification])
            showToast(nextNotification)
          }
        }
      },
      Math.floor(Math.random() * 4000) + 8000,
    ) // Random interval between 8-12 seconds

    return () => {
      if (notificationInterval.current) {
        clearInterval(notificationInterval.current)
      }
    }
  }, [data, getNextNotification, notificationsEnabled, isPaused])

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (notificationInterval.current) {
        clearInterval(notificationInterval.current)
      }
    }
  }, [])

  const handleToggleNotifications = () => {
    const newPausedState = !isPaused
    setIsPaused(newPausedState)

    if (newPausedState) {
      toast.info("Notifications paused")
    } else {
      toast.success("Notifications resumed")
    }
  }

  const handleClearAll = () => {
    setNotifications([])
    toast.info("All notifications cleared")
  }

  // Don't render anything if there's no data
  if (!data) return null

  // Only render the section if notifications are enabled
  const hasNotifications = notifications.length > 0
  const shouldShowPausedMessage = isPaused && !hasNotifications

  return (
    <>
      {/* Toast container positioned at top-right only */}
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            marginTop: "60px",
          },
        }}
      />

      {/* Only render the section if notifications are enabled */}
      {notificationsEnabled && (
        <div id="alerts-section" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Alerts & Notifications</h3>
            <div className="flex items-center gap-2">
              {hasNotifications && (
                <Button variant="ghost" size="sm" className="text-xs" onClick={handleClearAll}>
                  Clear All
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className={`text-xs flex items-center gap-1 ${
                  isPaused ? "text-orange-600 hover:text-orange-700" : "text-green-600 hover:text-green-700"
                }`}
                onClick={handleToggleNotifications}
              >
                {isPaused ? (
                  <>
                    <Play className="w-3 h-3" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3" />
                    Pause
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Show paused message when notifications are paused and there are no notifications */}
          {shouldShowPausedMessage && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-orange-700">
                <Pause className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Notifications are currently paused. Resume to see the notifications.
                </span>
              </div>
            </div>
          )}

          {/* Show notifications if available */}
          {hasNotifications && (
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-3 pr-2">
                {notifications.map((notification) => (
                  <Alert
                    key={notification.id}
                    variant={notification.type === "error" ? "destructive" : "default"}
                    className="cursor-pointer hover:bg-accent transition-colors"
                  >
                    <div className="flex items-start">
                      <div className="flex-shrink-0 pt-0.5">{getAlertIcon(notification.type)}</div>
                      <div className="ml-3">
                        <AlertTitle className="text-sm font-medium flex items-center gap-2">
                          {notification.title}
                          {notification.isCritical && (
                            <span className="bg-red-100 text-red-800 text-xs px-1 py-0.5 rounded">Critical</span>
                          )}
                        </AlertTitle>
                        <AlertDescription className="text-xs">{notification.description}</AlertDescription>
                        <div className="text-xs text-muted-foreground mt-1">
                          {notification.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </Alert>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      )}
    </>
  )
}

export default AlertsNotifications
