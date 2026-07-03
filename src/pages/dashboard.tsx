import { useGetTodayStats, useGetWeeklyStats, getGetTodayStatsQueryKey, getGetWeeklyStatsQueryKey } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Trophy, CheckCircle, Flame, Clock, Droplets, Target, BookOpen, CheckSquare } from "lucide-react";

export default function Dashboard() {
  const { data: todayStats, isLoading: isLoadingToday } = useGetTodayStats({
    query: { queryKey: getGetTodayStatsQueryKey() }
  });

  const { data: weeklyStats, isLoading: isLoadingWeekly } = useGetWeeklyStats({
    query: { queryKey: getGetWeeklyStatsQueryKey() }
  });

  const isLoading = isLoadingToday || isLoadingWeekly;

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-48 bg-muted rounded"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-muted rounded-xl"></div>)}
        </div>
        <div className="h-64 bg-muted rounded-xl"></div>
      </div>
    );
  }

  // Format days for Arabic chart display
  const chartData = weeklyStats?.days.map(day => {
    const d = new Date(day.date);
    const dayName = new Intl.DateTimeFormat("ar-EG", { weekday: "short" }).format(d);
    return {
      name: dayName,
      "ساعات الدراسة": Number((day.studyMinutes / 60).toFixed(1)),
    };
  }) || [];

  return (
    <div className="space-y-8 pb-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">الإحصائيات</h1>
        <p className="text-muted-foreground">تابع تقدمك وتطورك يوماً بعد يوم</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border rounded-2xl p-4 flex flex-col justify-center gap-2 items-center text-center">
          <div className="p-3 bg-primary/10 rounded-full text-primary">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{todayStats?.completionPercentage || 0}%</div>
            <div className="text-xs text-muted-foreground">إنجاز اليوم</div>
          </div>
        </div>

        <div className="bg-card border rounded-2xl p-4 flex flex-col justify-center gap-2 items-center text-center">
          <div className="p-3 bg-orange-500/10 rounded-full text-orange-500">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{weeklyStats?.streakDays || 0} أيام</div>
            <div className="text-xs text-muted-foreground">سلسلة الالتزام</div>
          </div>
        </div>

        <div className="bg-card border rounded-2xl p-4 flex flex-col justify-center gap-2 items-center text-center">
          <div className="p-3 bg-blue-500/10 rounded-full text-blue-500">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{Math.round((todayStats?.studyMinutesToday || 0) / 60)} ساعة</div>
            <div className="text-xs text-muted-foreground">دراسة اليوم</div>
          </div>
        </div>

        <div className="bg-card border rounded-2xl p-4 flex flex-col justify-center gap-2 items-center text-center">
          <div className="p-3 bg-cyan-500/10 rounded-full text-cyan-500">
            <Droplets className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold">{todayStats?.waterMinutesToday || 0} دقيقة</div>
            <div className="text-xs text-muted-foreground">نشاط صحي</div>
          </div>
        </div>
      </div>

      {/* Weekly Chart */}
      <section className="bg-card border rounded-2xl p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">دراسة الأسبوع (ساعات)</h2>
          <Target className="text-muted-foreground h-5 w-5" />
        </div>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
              />
              <Tooltip 
                cursor={{ fill: 'hsl(var(--secondary))' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))',
                  direction: 'rtl'
                }} 
              />
              <Bar dataKey="ساعات الدراسة" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Weekly Totals */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">إجمالي مهام الأسبوع</p>
            <p className="text-2xl font-bold mt-1">{weeklyStats?.totalCompletedTasks || 0} مهمة مكتملة</p>
          </div>
          <CheckSquare className="h-10 w-10 text-primary opacity-20" />
        </div>
        <div className="bg-card border rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">إجمالي وقت الدراسة</p>
            <p className="text-2xl font-bold mt-1">{Math.round((weeklyStats?.totalStudyMinutes || 0) / 60)} ساعة</p>
          </div>
          <BookOpen className="h-10 w-10 text-primary opacity-20" />
        </div>
      </section>
    </div>
  );
}