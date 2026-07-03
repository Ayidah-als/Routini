import { useEffect, useState } from "react";
import { Trophy, Medal, Crown, Star, Users } from "lucide-react";

type LeaderEntry = { rank: number; id: number; name: string; username: string; points: number; isMe: boolean };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard", { credentials: "include" })
      .then(r => r.json())
      .then(data => { setEntries(data); setIsLoading(false); })
      .catch(() => setIsLoading(false));
  }, []);

  const rankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
    return <span className="text-muted-foreground font-bold text-sm w-5 text-center">{rank}</span>;
  };

  const rankBg = (rank: number, isMe: boolean) => {
    if (isMe) return "bg-primary/5 border-primary/30";
    if (rank === 1) return "bg-yellow-50 border-yellow-200 dark:bg-yellow-900/10 dark:border-yellow-800/30";
    if (rank === 2) return "bg-slate-50 border-slate-200 dark:bg-slate-900/20 dark:border-slate-700/30";
    if (rank === 3) return "bg-amber-50 border-amber-200 dark:bg-amber-900/10 dark:border-amber-800/30";
    return "bg-card border-border";
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Trophy className="h-8 w-8 text-yellow-500" />
          لوحة الترتيب
        </h1>
        <p className="text-muted-foreground">أفضل المستخدمين الأكثر إنجازاً</p>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-16 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-16 bg-secondary/40 rounded-2xl border border-dashed">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-muted-foreground">لا يوجد مستخدمون بعد</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map(entry => (
            <div
              key={entry.id}
              data-testid={`row-leaderboard-${entry.id}`}
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${rankBg(entry.rank, entry.isMe)} ${entry.isMe ? "ring-2 ring-primary/20" : ""}`}
            >
              <div className="flex items-center justify-center w-8 flex-shrink-0">
                {rankIcon(entry.rank)}
              </div>

              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="font-bold text-primary text-lg">
                  {entry.name.charAt(0)}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground truncate">{entry.name}</span>
                  {entry.isMe && (
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-medium flex-shrink-0">أنت</span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">@{entry.username}</span>
              </div>

              <div className="flex items-center gap-1.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 px-3 py-1.5 rounded-lg flex-shrink-0">
                <Star className="h-4 w-4 fill-current" />
                <span className="font-bold text-sm">{entry.points}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
