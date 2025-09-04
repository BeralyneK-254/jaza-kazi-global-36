import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import ClientDashboard from "./pages/ClientDashboard";
import FindTasks from "./pages/FindTasks";
import Wallet from "./pages/Wallet";
import MyBids from "./pages/MyBids";
import MyProjects from "./pages/MyProjects";
import Messages from "./pages/Messages";
import Reviews from "./pages/Reviews";
import Profile from "./pages/Profile";
import Support from "./pages/Support";
import NotFound from "./pages/NotFound";
import ViewBids from "./pages/ViewBids";
import PostJob from "./pages/PostJob";
import HireFreelancers from "./pages/HireFreelancers";
import ManageProjects from "./pages/ManageProjects";
import WithdrawFunds from "./pages/WithdrawFunds";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/client-dashboard" element={<ClientDashboard />} />
            <Route path="/find-tasks" element={<FindTasks />} />
          <Route path="/my-bids" element={<MyBids />} />
          <Route path="/my-projects" element={<MyProjects />} />
          
          {/* Client-specific routes */}
          <Route path="/post-job" element={<PostJob />} />
          <Route path="/view-bids" element={<ViewBids />} />
          <Route path="/manage-projects" element={<ManageProjects />} />
          <Route path="/hire-freelancers" element={<HireFreelancers />} />
          <Route path="/withdraw-funds" element={<WithdrawFunds />} />
          
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/support" element={<Support />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
