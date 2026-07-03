import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { UserPlus } from "lucide-react";

export default function Register() {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        login(data);
        setLocation("/");
      },
      onError: (error: any) => {
        toast({
          title: "خطأ في التسجيل",
          description: error?.message || "حدث خطأ أثناء إنشاء الحساب",
          variant: "destructive",
        });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !name.trim() || !password.trim() || !confirmPassword.trim()) {
      toast({
        title: "تنبيه",
        description: "يرجى ملء جميع الحقول",
        variant: "destructive",
      });
      return;
    }
    if (password !== confirmPassword) {
      toast({
        title: "تنبيه",
        description: "كلمتا المرور غير متطابقتين",
        variant: "destructive",
      });
      return;
    }
    if (password.length < 6) {
      toast({
        title: "تنبيه",
        description: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
        variant: "destructive",
      });
      return;
    }
    
    registerMutation.mutate({ data: { username, name, password } });
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background p-4 rtl">
      <div className="w-full max-w-md bg-card border rounded-2xl p-8 shadow-lg">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-sm mb-4">
            <span className="text-primary-foreground font-bold text-3xl font-serif">ر</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">حساب جديد</h1>
          <p className="text-muted-foreground mt-2">انضم إلينا لتبدأ رحلتك</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">الاسم الكامل</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: أحمد محمد"
              className="text-right"
              disabled={registerMutation.isPending}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">اسم المستخدم</label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم مستخدم فريد"
              className="text-right"
              disabled={registerMutation.isPending}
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
              disabled={registerMutation.isPending}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">تأكيد كلمة المرور</label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="text-right"
              disabled={registerMutation.isPending}
            />
          </div>

          <Button
            type="submit"
            disabled={registerMutation.isPending}
            className="w-full h-12 text-lg font-bold gap-2 mt-4"
          >
            <UserPlus className="h-5 w-5" />
            {registerMutation.isPending ? "جاري التسجيل..." : "إنشاء الحساب"}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="text-primary hover:underline font-semibold">
            سجل دخولك
          </Link>
        </div>
      </div>
    </div>
  );
}
