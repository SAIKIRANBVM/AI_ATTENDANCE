import React, { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

// Providers
import { AuthProvider } from "@/contexts/AuthContext";
import { TooltipProvider } from "@/components/ui/tooltip";

// Lazy-loaded pages
const Home = lazy(() => import("@/pages/Home"));
// Update the import path to match the actual file name, e.g., AttendanceDashboard
const AttendanceDashboard = lazy(() => import("@/pages/AttendanceDashboard"));
const Predictions = lazy(() => import("@/pages/Prediction"));
const IntelligenceDashboard = lazy(
  () => import("@/pages/intelligence-dashboard")
);

// Error Boundary Component
const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    const errorHandler = (error: ErrorEvent) => {
      console.error("Error caught by error boundary:", error);
      setHasError(true);
    };

    window.addEventListener("error", errorHandler);
    return () => window.removeEventListener("error", errorHandler);
  }, []);

  if (hasError) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600">
            Something went wrong
          </h2>
          <p className="mt-2 text-gray-600">
            Please refresh the page or try again later.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// Loading Component
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-blue-500"></div>
  </div>
);

// Query Client Configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster position="top-right" richColors closeButton />
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Router>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/ai_attendance_dashboard" element={<AttendanceDashboard />} />
                  <Route path="/ai_attendance_dashboard/predictions" element={<Predictions />} />
                  <Route path="/ai_attendance_dashboard/intelligence" element={<IntelligenceDashboard />} />
                  <Route path="/ai_attendance_dashboard/alerts" element={<Navigate to="/ai_attendance_dashboard/intelligence" replace />} />
                  {/* Add more routes as needed */}
                </Routes>
              </Router>
            </Suspense>
          </ErrorBoundary>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
