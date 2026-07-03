import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { LogIn } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data);
        setLocation("/");
      },
      onError: (error: any) => {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: error?.message || "اسم المستخدم أو كلمة المرور غير صحيحة",
          variant: "destructive",
        });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast({
        title: "تنبيه",
        description: "يرجى إدخال اسم المستخدم وكلمة المرور",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate({ data: { username, password } });
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4 rtl">
      <div className="w-full max-w-md bg-card border rounded-2xl p-8 shadow-lg">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-sm mb-4">
            <span className="text-primary-foreground font-bold text-3xl font-serif">ر</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">تسجيل الدخول</h1>
          <p className="text-muted-foreground mt-2">مرحباً بعودتك إلى روتيني</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">اسم المستخدم</label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم المستخدم"
              className="text-right"
              disabled={loginMutation.isPending}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">كلمة المرور</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="text-right"
              disabled={loginMutation.isPending}
            />
          </div>

          <Button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full h-12 text-lg font-bold gap-2 mt-4"
          >
            <LogIn className="h-5 w-5" />
            {loginMutation.isPending ? "جاري الدخول..." : "دخول"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          ليس لديك حساب؟{" "}
          <Link href="/register" className="text-primary hover:underline font-semibold">
            سجل الآن
          </Link>
        </div>
      </div>
    </div>
  );
}
