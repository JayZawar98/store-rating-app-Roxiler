import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";

// Auth pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminUserDetail from "./pages/admin/AdminUserDetail";
import AdminStores from "./pages/admin/AdminStores";
import AdminAddStore from "./pages/admin/AdminAddStore";
import AdminAddUser from "./pages/admin/AdminAddUser";
import AdminChangePassword from "./pages/admin/AdminChangePassword";

// Normal user pages
import UserDashboard from "./pages/user/UserDashboard";
import UserStores from "./pages/user/UserStores";
import UserChangePassword from "./pages/user/UserChangePassword";

// Store owner pages
import StoreOwnerDashboard from "./pages/storeowner/StoreOwnerDashboard";
import StoreOwnerChangePassword from "./pages/storeowner/StoreOwnerChangePassword";

// Loading component
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

// Protected route component
function ProtectedRoute(props: { 
  component: React.ComponentType<any>; 
  requiredRole?: string;
}) {
  const { component: Component, requiredRole } = props;
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  
  if (!user) {
    return <LoginPage />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <NotFound />;
  }

  return <Component />;
}

function Router() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Admin routes */}
      <Route path="/admin" component={() => <ProtectedRoute component={AdminDashboard} requiredRole="admin" />} />
      <Route path="/admin/users" component={() => <ProtectedRoute component={AdminUsers} requiredRole="admin" />} />
      <Route path="/admin/users/:userId" component={({ userId }: any) => (
        <ProtectedRoute component={() => <AdminUserDetail userId={parseInt(userId)} />} requiredRole="admin" />
      )} />
      <Route path="/admin/users/add" component={() => <ProtectedRoute component={AdminAddUser} requiredRole="admin" />} />
      <Route path="/admin/change-password" component={() => <ProtectedRoute component={AdminChangePassword} requiredRole="admin" />} />
      <Route path="/admin/stores" component={() => <ProtectedRoute component={AdminStores} requiredRole="admin" />} />
      <Route path="/admin/stores/add" component={() => <ProtectedRoute component={AdminAddStore} requiredRole="admin" />} />

      {/* Normal user routes */}
      <Route path="/user" component={() => <ProtectedRoute component={UserDashboard} requiredRole="user" />} />
      <Route path="/user/stores" component={() => <ProtectedRoute component={UserStores} requiredRole="user" />} />
      <Route path="/user/change-password" component={() => <ProtectedRoute component={UserChangePassword} requiredRole="user" />} />

      {/* Store owner routes */}
      <Route path="/store-owner" component={() => <ProtectedRoute component={StoreOwnerDashboard} requiredRole="store_owner" />} />
      <Route path="/store-owner/change-password" component={() => <ProtectedRoute component={StoreOwnerChangePassword} requiredRole="store_owner" />} />

      {/* Default route - redirect based on role */}
      <Route path="/" component={() => {
        if (!user) return <LoginPage />;
        
        switch (user.role) {
          case 'admin':
            return <AdminDashboard />;
          case 'user':
            return <UserDashboard />;
          case 'store_owner':
            return <StoreOwnerDashboard />;
          default:
            return <NotFound />;
        }
      }} />

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
