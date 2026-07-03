import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUpdateUserProfile } from "@workspace/api-client-react";

export function WelcomeDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  
  const updateUserProfile = useUpdateUserProfile();

  useEffect(() => {
    const savedName = localStorage.getItem("routini_user_name");
    if (!savedName) {
      setOpen(true);
    }
  }, []);

  const handleSave = () => {
    if (!name.trim()) return;
    
    localStorage.setItem("routini_user_name", name.trim());
    updateUserProfile.mutate({ data: { name: name.trim() } });
    window.dispatchEvent(new CustomEvent("routini:nameUpdated", { detail: name.trim() }));
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-right">أهلاً بك في روتيني</DialogTitle>
          <DialogDescription className="text-right">
            مساحتك الهادئة لتنظيم وقتك ومتابعة مهامك الجامعية. ما هو اسمك؟
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <Input 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="الاسم..."
            className="text-right"
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        </div>
        <DialogFooter className="sm:justify-start">
          <Button type="button" onClick={handleSave} disabled={!name.trim()} className="w-full sm:w-auto">
            البدء
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
