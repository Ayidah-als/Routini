import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import AddTask from "@/pages/add-task";
import Dashboard from "@/pages/dashboard";
import Badges from "@/pages/badges";
import Leaderboard from "@/pages/leaderboard";
import Login from "@/pages/login";
import Register from "@/pages/register";
import { Layout } from "@/components/layout";
import { AuthProvider, useAuth } from "@/contexts/auth-context";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, path }: { component: any, path: string }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background rtl">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-sm animate-pulse">
          <span className="text-primary-foreground font-bold text-3xl font-serif">ر</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return (
    <Route path={path}>
      <Layout>
        <Component />
      </Layout>
    </Route>
  );
}

function PublicRoute({ component: Component, path }: { component: any, path: string }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background rtl">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-sm animate-pulse">
          <span className="text-primary-foreground font-bold text-3xl font-serif">ر</span>
        </div>
      </div>
    );
  }

  if (user) {
    return <Redirect to="/" />;
  }

  return <Route path={path} component={Component} />;
}

function Router() {
  return (
    <Switch>
      <PublicRoute path="/login" component={Login} />
      <PublicRoute path="/register" component={Register} />
      
      <ProtectedRoute path="/" component={Home} />
      <ProtectedRoute path="/add-task" component={AddTask} />
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/badges" component={Badges} />
      <ProtectedRoute path="/leaderboard" component={Leaderboard} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="routini-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
