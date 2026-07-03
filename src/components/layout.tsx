import { Link, useLocation } from "wouter";
import { Home, PlusSquare, LayoutDashboard, Award, Moon, Sun, LogOut, Star, Trophy } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Button } from "./ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useLogout } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        logout();
      },
      onError: () => {
        // Force logout anyway
        logout();
      }
    }
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const navItems = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/add-task", label: "مهمة جديدة", icon: PlusSquare },
    { href: "/dashboard", label: "الإحصائيات", icon: LayoutDashboard },
    { href: "/badges", label: "الأوسمة", icon: Award },
    { href: "/leaderboard", label: "الترتيب", icon: Trophy },
  ];

  return (
    <div className="flex min-h-[100dvh] bg-background flex-col md:flex-row rtl">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-card border-b border-border z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold font-serif">ر</span>
          </div>
          <span className="font-bold text-lg text-foreground">{user?.name || "روتيني"}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-1 text-yellow-500 font-bold ml-2">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm">{user?.points || 0}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout-mobile" title="تسجيل الخروج">
            <LogOut className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-card border-l border-border fixed h-full right-0">
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-bold text-xl font-serif">ر</span>
            </div>
            <span className="font-bold text-2xl text-foreground">روتيني</span>
          </div>
          
          <div className="bg-secondary/50 rounded-xl p-3 flex items-center justify-between">
            <span className="font-medium text-sm text-foreground truncate max-w-[120px]">{user?.name}</span>
            <div className="flex items-center gap-1 text-yellow-500 font-bold bg-yellow-500/10 px-2 py-1 rounded-md">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="text-sm">{user?.points || 0}</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto space-y-2">
          <Button variant="outline" className="w-full justify-start gap-3" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            <span>{theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}</span>
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
            data-testid="button-logout-desktop"
          >
            <LogOut className="h-5 w-5" />
            <span>تسجيل الخروج</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:mr-64 pb-20 md:pb-0">
        <div className="max-w-4xl mx-auto p-4 md:p-8 animate-in fade-in duration-500">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around p-2 pb-safe z-50">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-1 p-2 min-w-[4rem] transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              <div className={`p-1.5 rounded-full ${isActive ? "bg-primary/10" : ""}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
