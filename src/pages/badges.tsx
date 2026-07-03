import { useGetBadges, getGetBadgesQueryKey } from "@workspace/api-client-react";
import { Trophy, Droplets, BookOpen, Star, Flame, Target, Lock, Share2, Copy, Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const ICON_MAP: Record<string, React.ElementType> = {
  trophy: Trophy, droplets: Droplets, book: BookOpen,
  star: Star, flame: Flame, target: Target,
};

export default function Badges() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const { data, isLoading } = useGetBadges({ query: { queryKey: getGetBadgesQueryKey() } });

  const points = data?.points || 0;
  const badges = data?.badges || [];
  const earnedBadges = badges.filter(b => b.earned);
  const unearnedBadges = badges.filter(b => !b.earned);
  const nextBadge = [...unearnedBadges].sort((a, b) => (a.requiredPoints || 0) - (b.requiredPoints || 0))[0];
  const progressToNext = nextBadge?.requiredPoints ? Math.min(100, Math.round((points / nextBadge.requiredPoints) * 100)) : 100;

  const buildShareText = () => {
    const badgeNames = earnedBadges.map(b => b.name).join("، ");
    const lines = [
      `🏆 إنجازاتي في روتيني`,
      ``,
      `الاسم: ${user?.name}`,
      `النقاط: ${points} نقطة`,
      earnedBadges.length > 0 ? `الأوسمة (${earnedBadges.length}): ${badgeNames}` : `لم أحصل على أوسمة بعد — قريباً!`,
      ``,
      `📱 انضم إليّ في روتيني وابدأ تنظيم يومك!`,
    ];
    return lines.join("\n");
  };

  const handleShare = async () => {
    const text = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ title: "إنجازاتي في روتيني", text });
      } catch (_) { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "تم النسخ!", description: "يمكنك الآن لصقه في أي مكان" });
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-48 bg-muted rounded" />
        <div className="h-40 bg-muted rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-40 bg-muted rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">الأوسمة والإنجازات</h1>
        <p className="text-muted-foreground">اجمع النقاط من خلال إنجاز المهام وافتح أوسمة جديدة</p>
      </header>

      {/* Points Banner */}
      <section className="bg-primary text-primary-foreground rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 opacity-20">
          <Star className="w-32 h-32" />
        </div>
        <div className="relative z-10">
          <div className="text-primary-foreground/80 font-medium mb-1">نقاطك الحالية</div>
          <div className="text-5xl font-black mb-4">{points} <span className="text-xl font-normal opacity-80">نقطة</span></div>

          {/* Share Button */}
          <Button
            onClick={handleShare}
            variant="secondary"
            size="sm"
            className="gap-2 bg-primary-foreground/15 hover:bg-primary-foreground/25 text-primary-foreground border-primary-foreground/20"
            data-testid="button-share-points"
          >
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? "تم النسخ!" : "شارك نقاطك"}
          </Button>

          {nextBadge && (
            <div className="mt-5 pt-4 border-t border-primary-foreground/20">
              <div className="flex justify-between items-end mb-2 text-sm">
                <span>الوسام القادم: {nextBadge.name}</span>
                <span>{points} / {nextBadge.requiredPoints}</span>
              </div>
              <Progress value={progressToNext} className="h-2 bg-primary-foreground/20" />
            </div>
          )}
        </div>
      </section>

      {/* Earned Badges */}
      {earnedBadges.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <span>أوسمتي ({earnedBadges.length})</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {earnedBadges.map(badge => {
              const Icon = ICON_MAP[badge.icon] || Star;
              return (
                <div key={badge.id} data-testid={`card-badge-${badge.id}`}
                  className="bg-card border-2 border-yellow-200 dark:border-yellow-900/30 rounded-xl p-5 text-center shadow-sm relative overflow-hidden group hover:border-yellow-400/50 transition-colors">
                  <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-yellow-400/0 via-yellow-400 to-yellow-400/0 opacity-50" />
                  <div className="w-16 h-16 mx-auto bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="font-bold text-foreground mb-1">{badge.name}</h3>
                  <p className="text-xs text-muted-foreground">{badge.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {earnedBadges.length === 0 && (
        <div className="text-center py-10 bg-secondary/30 rounded-2xl border border-dashed">
          <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-medium text-foreground">لم تحصل على أوسمة بعد</p>
          <p className="text-sm text-muted-foreground mt-1">أكمل المهام لتجمع النقاط وتفتح أوسمة</p>
        </div>
      )}

      {/* Locked Badges */}
      {unearnedBadges.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="text-xl font-bold flex items-center gap-2 text-muted-foreground">
            <Lock className="h-5 w-5" />
            <span>أوسمة مقفلة</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {unearnedBadges.map(badge => {
              const Icon = ICON_MAP[badge.icon] || Star;
              return (
                <div key={badge.id}
                  className="bg-secondary/40 border border-border/50 rounded-xl p-5 text-center relative overflow-hidden opacity-70 grayscale-[50%]">
                  <div className="w-14 h-14 mx-auto bg-muted text-muted-foreground rounded-full flex items-center justify-center mb-3">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-medium text-foreground mb-1">{badge.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{badge.description}</p>
                  <div className="inline-block bg-background px-3 py-1 rounded-full text-xs font-medium border">
                    {badge.requiredPoints} نقطة
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
