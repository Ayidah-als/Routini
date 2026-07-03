import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateTask, useGetTasks, getGetTasksQueryKey, TaskInputTaskType, TaskInputRecurrence, TaskInputReminderOffsetMinutes } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Droplets, Activity, CheckSquare, Save, Zap, Flame } from "lucide-react";
import { format } from "date-fns";

const TYPE_ICONS = { study: BookOpen, health: Droplets, sports: Activity, personal: CheckSquare };
const TYPE_LABELS: Record<string, string> = { study: "دراسة", health: "صحة", sports: "رياضة", personal: "أعمال شخصية" };

const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "سهل", points: 5, color: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400" },
  { value: "medium", label: "متوسط", points: 10, color: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400" },
  { value: "hard", label: "صعب", points: 20, color: "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-400" },
];

export default function AddTask() {
  const [, setLocation] = useLocation();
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
  const [reminderOffsetMinutes, setReminderOffsetMinutes] = useState<string>("15");

  const createTaskMutation = useCreateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey({ date: today }) });
        toast({ title: "تم الحفظ", description: "تمت إضافة المهمة بنجاح" });
        setLocation("/");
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

  const selectedDiff = DIFFICULTY_OPTIONS.find(d => d.value === difficulty)!;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">مهمة جديدة</h1>
        <p className="text-muted-foreground">أضف مهمة لجدولك اليومي لتبقى منظماً</p>
      </header>

      <form onSubmit={handleSubmit} className="bg-card border rounded-2xl p-6 shadow-sm space-y-5">

        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold">اسم المهمة <span className="text-destructive">*</span></label>
          <Input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثال: مراجعة محاضرة الرياضيات..."
            className="text-right"
            disabled={createTaskMutation.isPending}
            data-testid="input-task-name"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold">وصف / تعليمات <span className="text-muted-foreground text-xs font-normal">(اختياري)</span></label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="أضف تفاصيل أو خطوات التنفيذ..."
            rows={3}
            disabled={createTaskMutation.isPending}
            className="w-full text-right rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          />
        </div>

        {/* Difficulty */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold">مستوى الصعوبة</label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDifficulty(opt.value)}
                disabled={createTaskMutation.isPending}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${
                  difficulty === opt.value ? opt.color + " border-current" : "border-border hover:bg-secondary"
                }`}
                data-testid={`button-difficulty-${opt.value}`}
              >
                <span className="font-bold text-base">{opt.label}</span>
                <span className="text-xs opacity-75">+{opt.points} نقطة</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Time */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold">وقت البدء</label>
            <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} disabled={createTaskMutation.isPending} />
          </div>

          {/* Duration */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold">المدة الزمنية</label>
            <Select value={durationMinutes} onValueChange={setDurationMinutes} disabled={createTaskMutation.isPending}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 دقائق</SelectItem>
                <SelectItem value="30">30 دقيقة</SelectItem>
                <SelectItem value="60">ساعة واحدة</SelectItem>
                <SelectItem value="120">ساعتان</SelectItem>
                <SelectItem value="180">3 ساعات</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Task Type */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold">نوع المهمة</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TYPE_ICONS) as TaskInputTaskType[]).map(type => {
                const Icon = TYPE_ICONS[type];
                return (
                  <button key={type} type="button" disabled={createTaskMutation.isPending} onClick={() => setTaskType(type)}
                    className={`flex items-center gap-2 p-3 rounded-xl border transition-colors ${taskType === type ? "bg-primary text-primary-foreground border-primary" : "bg-background hover:bg-secondary border-border"}`}
                    data-testid={`button-task-type-${type}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="font-medium text-sm">{TYPE_LABELS[type]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recurrence */}
          <div className="space-y-1.5">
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

          {/* Reminder */}
          <div className="space-y-1.5">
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

          {/* Video URL */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold">رابط فيديو <span className="text-muted-foreground text-xs font-normal">(اختياري)</span></label>
            <Input
              value={videoUrl}
              onChange={e => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className="text-left"
              type="url"
              disabled={createTaskMutation.isPending}
              data-testid="input-video-url"
            />
          </div>
        </div>

        {/* Points preview */}
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${selectedDiff.color}`}>
          <Zap className="h-4 w-4" />
          <span>إكمال هذه المهمة سيمنحك <strong>+{selectedDiff.points} نقاط</strong> ({selectedDiff.label})</span>
        </div>

        <Button type="submit" disabled={createTaskMutation.isPending} className="w-full h-12 text-lg font-bold gap-2" data-testid="button-submit-task">
          <Save className="h-5 w-5" />
          {createTaskMutation.isPending ? "جاري الحفظ..." : "حفظ المهمة"}
        </Button>
      </form>
    </div>
  );
}
