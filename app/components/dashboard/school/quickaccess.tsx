"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import AddStudents from "../student/addstudent";
import AddTeachers from "../teacher/addteacher";

export function QuickAccess({ schoolId }: { schoolId: string }) {
  const [openDialog, setOpenDialog] = useState<"student" | "teacher" | null>(null);
  const [pending, setPending] = useState(false);

  // A dialog cannot be closed while it is saving
  const toggle = (name: "student" | "teacher") => (open: boolean) => {
    if (!pending) setOpenDialog(open ? name : null);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 className="text-lg font-semibold text-slate-900">Quick Actions</h3>

      <div className="mt-4 flex flex-col gap-3 sm:mt-6">
        <Dialog open={openDialog === "student"} onOpenChange={toggle("student")}>
          <DialogTrigger asChild>
            <button type="button" className="rounded-2xl bg-indigo-700 px-4 py-3 font-medium text-white transition hover:bg-indigo-800">
              Add Student
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Student</DialogTitle>
            </DialogHeader>
            <AddStudents schoolId={schoolId} onPendingChange={setPending} />
          </DialogContent>
        </Dialog>

        <Dialog open={openDialog === "teacher"} onOpenChange={toggle("teacher")}>
          <DialogTrigger asChild>
            <button type="button" className="rounded-2xl border border-slate-200 px-4 py-3 font-medium text-slate-700 transition hover:bg-slate-50">
              Add Teacher
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Teacher</DialogTitle>
            </DialogHeader>
            <AddTeachers schoolId={schoolId} onPendingChange={setPending} />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
