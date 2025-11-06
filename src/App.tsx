import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Auth from "./pages/Auth";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import DoctorDetail from "./pages/DoctorDetail";
import Pharmacy from "./pages/Pharmacy";
import Profile from "./pages/Profile";
import SymptomChecker from "./pages/SymptomChecker";
import ReportAnalyzer from "./pages/ReportAnalyzer";
import MedicationAssistant from "./pages/MedicationAssistant";
import HealthRecords from "./pages/HealthRecords";
import ConsultDoctor from "./pages/ConsultDoctor";
import DoctorDashboard from "./pages/DoctorDashboard";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Welcome />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          
          {/* Patient routes */}
          <Route path="/home" element={<ProtectedRoute requiredRole="patient"><Home /></ProtectedRoute>} />
          <Route path="/doctor/:id" element={<ProtectedRoute requiredRole="patient"><DoctorDetail /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute requiredRole="patient"><Pharmacy /></ProtectedRoute>} />
          <Route path="/pharmacy" element={<ProtectedRoute requiredRole="patient"><Pharmacy /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute requiredRole="patient"><Profile /></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute requiredRole="patient"><Home /></ProtectedRoute>} />
          <Route path="/symptom-checker" element={<ProtectedRoute requiredRole="patient"><SymptomChecker /></ProtectedRoute>} />
          <Route path="/report-analyzer" element={<ProtectedRoute requiredRole="patient"><ReportAnalyzer /></ProtectedRoute>} />
          <Route path="/medication-assistant" element={<ProtectedRoute requiredRole="patient"><MedicationAssistant /></ProtectedRoute>} />
          <Route path="/health-records" element={<ProtectedRoute requiredRole="patient"><HealthRecords /></ProtectedRoute>} />
          <Route path="/consult-doctor" element={<ProtectedRoute requiredRole="patient"><ConsultDoctor /></ProtectedRoute>} />
          
          {/* Doctor routes */}
          <Route path="/doctor-dashboard" element={<ProtectedRoute requiredRole="doctor"><DoctorDashboard /></ProtectedRoute>} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
