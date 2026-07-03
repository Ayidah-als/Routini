import { useEffect, useState } from "react";
import { useGetTasks, useCompleteTask, useCreateTask, getGetTasksQueryKey, Task, TaskInputTaskType, TaskInputRecurrence, TaskInputReminderOffsetMinutes } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Droplets, Activity, CheckSquare, Bell, Clock, CheckCircle2, Circle, Plus, Save } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { TaskTree } from "@/components/task-tree";

const TYPE_ICONS = {
  study: BookOpen,
  health: Droplets,
  sports: Activity,
  personal: CheckSquare,
};

const TYPE_LABELS: Record<string, string> = {
  study: "دراسة",
  health: "صحة",
  sports: "رياضة",
  personal: "أعمال شخصية",
};

const QUOTES = [
  "النجاح ليس مصادفة، بل هو نتيجة عمل متواصل وإصرار لا ينكسر.",
  "كل يوم تبدأ من جديد هو فرصة لتكون نسخة أفضل من نفسك.",
  "الأهداف الكبيرة تبدأ بخطوات صغيرة — ابدأ الآن.",
  "الإنضباط يصنع الفرق بين الحلم والإنجاز.",
  "من جدّ وجد، ومن زرع حصد.",
  "لا تؤجل عمل اليوم إلى الغد — غدٌ لديه مهامه الخاصة.",
  "التنظيم هو الخطوة الأولى نحو التميز.",
  "حافظ على روتينك، وسيحافظ روتينك على نجاحك.",
  "اجعل يومك يحكي قصة إنجاز لا تندم عليها.",
  "الوقت كالسيف، إن لم تقطعه قطعك.",
  "كن صاحب إنجاز، لا صاحب عذر.",
  "كل مهمة تنجزها اليوم هي استثمار في غدك.",
  "التقدم البطيء أفضل من الثبات — استمر!",
  "قيمة الإنسان بما يفعله لا بما يقوله.",
  "ابنِ يومك حجرة حجرة — الاستمرارية هي السر.",
];

function getTodayArabic(): string {
  const now = new Date();
  const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const dayName = days[now.getDay()];
  const day = now.getDate();
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  return `${dayName}، ${day} ${month} ${year}`;
}

function getDailyQuote(): string {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return QUOTES[dayOfYear % QUOTES.length];
}

const DIFFICULTY_OPTIONS = [
  { value: "easy",   label: "سهل",   points: 5,  color: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400" },
  { value: "medium", label: "متوسط", points: 10, color: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400" },
  { value: "hard",   label: "صعب",   points: 20, color: "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-400" },
];

function AddTaskDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [startTime, setStartTime] = useState("08:00");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [taskType, setTaskType] = useState<TaskInputTaskType>("study");
  const [recurrence, setRecurrence] = useState<TaskInputRecurrence>("none");
  const [reminderOffsetMinutes, setReminderOffsetMinutes] = useState("15");

  const reset = () => {
    setName(""); setDescription(""); setVideoUrl(""); setDifficulty("medium");
    setStartTime("08:00"); setDurationMinutes("60"); setTaskType("study");
    setRecurrence("none"); setReminderOffsetMinutes("15");
  };

  const createTaskMutation = useCreateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey({ date: today }) });
        toast({ title: "تم الحفظ", description: "تمت إضافة المهمة بنجاح" });
        reset();
        onOpenChange(false);
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة المهمة", variant: "destructive" });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: "تنبيه", description: "يرجى إدخال اسم المهمة", variant: "destructive" });
      return;
    }
    createTaskMutation.mutate({
      data: {
        name: name.trim(),
        description: description.trim() || undefined,
        videoUrl: videoUrl.trim() || undefined,
        difficulty,
        startTime,
        durationMinutes: parseInt(durationMinutes, 10),
        taskType,
        recurrence,
        reminderOffsetMinutes: parseInt(reminderOffsetMinutes, 10) as TaskInputReminderOffsetMinutes,
        date: today,
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-right">إضافة مهمة جديدة</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Name */}
          <div className="space-y-1">
            <label className="text-sm font-semibold">اسم المهمة <span className="text-destructive">*</span></label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: مراجعة محاضرة الرياضيات..."
              className="text-right"
              disabled={createTaskMutation.isPending}
              data-testid="input-task-name"
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-sm font-semibold">
              وصف / تعليمات <span className="text-muted-foreground text-xs font-normal">(اختياري)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="أضف تفاصيل أو خطوات التنفيذ..."
              rows={2}
              disabled={createTaskMutation.isPending}
              className="w-full text-right rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
            />
          </div>

          {/* Difficulty */}
          <div className="space-y-1">
            <label className="text-sm font-semibold">مستوى الصعوبة</label>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTY_OPTIONS.map(opt => (
                <button key={opt.value} type="button" onClick={() => setDifficulty(opt.value)}
                  disabled={createTaskMutation.isPending}
                  className={`flex flex-col items-center gap-0.5 p-2.5 rounded-xl border-2 transition-all text-sm ${difficulty === opt.value ? opt.color + " border-current" : "border-border hover:bg-secondary"}`}>
                  <span className="font-bold">{opt.label}</span>
                  <span className="text-xs opacity-70">+{opt.points} نقطة</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-semibold">وقت البدء</label>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} disabled={createTaskMutation.isPending} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">المدة</label>
              <Select value={durationMinutes} onValueChange={setDurationMinutes} disabled={createTaskMutation.isPending}>
                <SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 دقائق</SelectItem>
                  <SelectItem value="30">30 دقيقة</SelectItem>
                  <SelectItem value="60">ساعة</SelectItem>
                  <SelectItem value="120">ساعتان</SelectItem>
                  <SelectItem value="180">3 ساعات</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold">نوع المهمة</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TYPE_ICONS) as TaskInputTaskType[]).map((type) => {
                const Icon = TYPE_ICONS[type];
                return (
                  <button key={type} type="button" disabled={createTaskMutation.isPending} onClick={() => setTaskType(type)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border transition-colors ${taskType === type ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-secondary border-border"}`}
                    data-testid={`button-task-type-${type}`}>
                    <Icon className="h-4 w-4" />
                    <span className="font-medium text-sm">{TYPE_LABELS[type]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-semibold">التكرار</label>
              <Select value={recurrence} onValueChange={(v: any) => setRecurrence(v)} disabled={createTaskMutation.isPending}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">لا تكرار</SelectItem>
                  <SelectItem value="daily">يومياً</SelectItem>
                  <SelectItem value="weekly">أسبوعياً</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold">التذكير قبل</label>
              <Select value={reminderOffsetMinutes} onValueChange={setReminderOffsetMinutes} disabled={createTaskMutation.isPending}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 دقائق</SelectItem>
                  <SelectItem value="15">15 دقيقة</SelectItem>
                  <SelectItem value="30">30 دقيقة</SelectItem>
                  <SelectItem value="60">60 دقيقة</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Video URL */}
          <div className="space-y-1">
            <label className="text-sm font-semibold">
              رابط فيديو <span className="text-muted-foreground text-xs font-normal">(اختياري)</span>
            </label>
            <Input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className="text-left"
              type="url"
              disabled={createTaskMutation.isPending}
            />
          </div>

          <Button type="submit" disabled={createTaskMutation.isPending} className="w-full h-11 font-bold gap-2" data-testid="button-submit-task">
            <Save className="h-4 w-4" />
            {createTaskMutation.isPending ? "جاري الحفظ..." : "حفظ المهمة"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const today = format(new Date(), "yyyy-MM-dd");
  const { data: tasks, isLoading } = useGetTasks(
    { date: today },
    { query: { enabled: true, queryKey: getGetTasksQueryKey({ date: today }) } }
  );

  const completeTaskMutation = useCompleteTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey({ date: today }) });
        toast({ title: "عاش! 🎉", description: "تم إنجاز المهمة بنجاح. شجرتك تكبر!" });
      },
    },
  });

  const handleToggleTask = (task: Task) => {
    completeTaskMutation.mutate({ id: task.id, data: { isCompleted: !task.isCompleted } });
  };

  useEffect(() => {
    if (!tasks) return;
    if (Notification.permission === "default") Notification.requestPermission();

    const timers: ReturnType<typeof setTimeout>[] = [];
    const now = new Date();

    tasks.forEach((task) => {
      if (task.isCompleted) return;
      const [hours, minutes] = task.startTime.split(":").map(Number);
      const taskTime = new Date();
      taskTime.setHours(hours, minutes, 0, 0);
      const offsetMs = task.reminderOffsetMinutes * 60 * 1000;
      const reminderTime = new Date(taskTime.getTime() - offsetMs);
      const endTime = new Date(taskTime.getTime() + task.durationMinutes * 60 * 1000);

      if (reminderTime > now) {
        timers.push(setTimeout(() => {
          if (Notification.permission === "granted") {
            new Notification(`تذكير: ${task.name}`, { body: `تبدأ المهمة خلال ${task.reminderOffsetMinutes} دقيقة` });
          }
          toast({ title: `تذكير: ${task.name}`, description: `تبدأ المهمة خلال ${task.reminderOffsetMinutes} دقيقة`, action: <Bell className="h-4 w-4" /> });
        }, reminderTime.getTime() - now.getTime()));
      }

      if (endTime > now) {
        timers.push(setTimeout(() => {
          toast({
            title: `انتهى وقت ${task.name}`,
            description: "هل أكملت المهمة؟",
            action: <Button size="sm" onClick={() => handleToggleTask(task)}>نعم، أكملتها</Button>,
          });
        }, endTime.getTime() - now.getTime()));
      }
    });

    return () => timers.forEach(clearTimeout);
  }, [tasks]);

  const completedTasks = tasks?.filter((t) => t.isCompleted) || [];
  const progress = tasks?.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const arabicDate = getTodayArabic();
  const quote = getDailyQuote();

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground font-medium">{arabicDate}</p>
        <h1 className="text-3xl font-bold text-foreground">
          أهلاً، {user?.name || "..."} ✨
        </h1>
        {/* Motivational quote */}
        <p className="text-sm text-muted-foreground italic border-r-2 border-primary/50 pr-3 mt-2">
          "{quote}"
        </p>
      </header>

      {/* Progress + Tree card */}
      <section className="bg-card border rounded-2xl p-5 shadow-sm">
        <div className="flex items-start gap-4">
          {/* Tree */}
          <div className="flex-shrink-0">
            <TaskTree progress={progress} completedCount={completedTasks.length} />
          </div>

          {/* Progress info */}
          <div className="flex-1 pt-2">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h2 className="text-lg font-semibold">إنجاز اليوم</h2>
                <p className="text-sm text-muted-foreground">
                  {completedTasks.length} من {tasks?.length || 0} مهام
                </p>
              </div>
              <div className="text-3xl font-black text-primary">{progress}%</div>
            </div>
            <Progress value={progress} className="h-3" />

            {progress === 100 && tasks && tasks.length > 0 && (
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold mt-2 animate-pulse">
                🌳 شجرتك اكتملت! أنجزت يومك بالكامل!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Tasks list */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">مهام اليوم</h2>
          <button
            onClick={() => setAddDialogOpen(true)}
            className="flex items-center gap-1 text-sm text-primary hover:underline"
            data-testid="button-open-add-task"
          >
            <Plus className="h-4 w-4" />
            إضافة مهمة
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : tasks?.length === 0 ? (
          <button
            onClick={() => setAddDialogOpen(true)}
            className="w-full text-center py-12 bg-secondary/50 rounded-2xl border border-dashed hover:bg-secondary/80 hover:border-primary/50 transition-colors cursor-pointer group"
            data-testid="button-empty-add-task"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Plus className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-foreground">لا توجد مهام اليوم</h3>
                <p className="text-sm text-muted-foreground mt-1">اضغط هنا لإضافة مهمتك الأولى!</p>
              </div>
            </div>
          </button>
        ) : (
          <div className="space-y-3">
            {tasks?.sort((a, b) => a.startTime.localeCompare(b.startTime)).map((task, index) => {
              const Icon = TYPE_ICONS[task.taskType as keyof typeof TYPE_ICONS] ?? CheckSquare;
              return (
                <div
                  key={task.id}
                  data-testid={`card-task-${task.id}`}
                  className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${
                    task.isCompleted
                      ? "bg-secondary/30 border-transparent opacity-60"
                      : "bg-card border-border hover:shadow-md hover:border-primary/30"
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <button
                    onClick={() => handleToggleTask(task)}
                    className="flex-shrink-0 transition-transform active:scale-90 text-primary"
                    data-testid={`button-toggle-task-${task.id}`}
                  >
                    {task.isCompleted ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                    )}
                  </button>

                  <div className={`flex-1 ${task.isCompleted ? "line-through text-muted-foreground" : ""}`}>
                    <h3 className="font-semibold text-lg">{task.name}</h3>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {task.startTime} ({task.durationMinutes} د)
                      </span>
                      <span className="flex items-center gap-1">
                        <Icon className="h-3 w-3" />
                        {TYPE_LABELS[task.taskType] ?? task.taskType}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <AddTaskDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} />
    </div>
  );
}
