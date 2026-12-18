"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DOBPicker } from "../dob";
import { ClassSelect } from "../classselect";
import { Field, FormSection, SubmitBar, inputClass } from "../field";
import { createTeacher } from "@/app/actions/teachers/create-teacher";
import { createClient } from "@/app/lib/client";

const EMPTY = { fullName: "", email: "", password: "" };
const plainInput = inputClass.replace("mt-1.5 ", "");

type SchoolClass = { name: string; subjects: string[] };
type Assignment = { className: string; subjects: string[] };

export default function AddTeachers({
  schoolId,
  onPendingChange,
}: {
  schoolId: string;
  onPendingChange?: (pending: boolean) => void;
}) {
  const [values, setValues] = useState(EMPTY);
  const [assignments, setAssignments] = useState<Assignment[]>([{ className: "", subjects: [] }]);
  const [dob, setDob] = useState<Date | undefined>();
  const [loading, setLoading] = useState(false);
  // null while loading
  const [classes, setClasses] = useState<SchoolClass[] | null>(null);
  const [classError, setClassError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function loadClasses() {
      const { data, error } = await createClient()
        .from("classes")
        .select("class_name, class_subjects(subjects(subject_name))")
        .eq("school_id", schoolId);
      if (error) throw error;
      setClasses(
        (data as any[])
          .map((c) => ({
            name: c.class_name as string,
            subjects: c.class_subjects
              .map((row: any) => row.subjects?.subject_name)
              .filter(Boolean)
              .sort(),
          }))
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      );
    }
    loadClasses().catch(() => setClassError(true));
  }, [schoolId]);

  const update = (key: keyof typeof EMPTY, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const updateAssignment = (index: number, next: Assignment) =>
    setAssignments((prev) => prev.map((item, i) => (i === index ? next : item)));

  const chosen = assignments.map((a) => a.className).filter(Boolean);
  const canAddAnother = !!classes && assignments.length < classes.length;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (assignments.some((a) => !a.className || a.subjects.length === 0)) {
      toast.error("Each class needs at least one subject.");
      return;
    }
    setLoading(true);
    onPendingChange?.(true);

    try {
      const result = await createTeacher({
        ...values,
        assignments,
        dob: dob ? format(dob, "yyyy-MM-dd") : undefined,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Teacher added successfully");
      setValues(EMPTY);
      setAssignments([{ className: "", subjects: [] }]);
      setDob(undefined);
      router.refresh();
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
      onPendingChange?.(false);
    }
  }

  const classPlaceholder = classError
    ? "Could not load classes"
    : classes === null
      ? "Loading classes..."
      : classes.length === 0
        ? "No classes yet"
        : "Select class";

  return (
    <form onSubmit={handleSubmit} aria-busy={loading} className="max-h-[70vh] overflow-y-auto p-1">
      <fieldset disabled={loading} className="min-w-0 space-y-6">
        <FormSection title="Teacher details">
          <Field label="Full name" required>
            <input required value={values.fullName} onChange={(e) => update("fullName", e.target.value)} className={plainInput} />
          </Field>
          <Field label="Email" required>
            <input type="email" required value={values.email} onChange={(e) => update("email", e.target.value)} className={plainInput} />
          </Field>
          <Field label="Password (8+ characters)" required>
            <input type="password" required minLength={8} value={values.password} onChange={(e) => update("password", e.target.value)} className={plainInput} />
          </Field>
          <Field label="Date of birth">
            <DOBPicker value={dob} onChange={setDob} />
          </Field>
        </FormSection>

        <FormSection title="Classes taught">
          {classError && (
            <p role="alert" className="text-sm text-red-500">
              Could not load classes. Close this window and open it again to retry.
            </p>
          )}

          {assignments.map((assignment, index) => {
            const available = classes?.find((c) => c.name === assignment.className)?.subjects ?? [];
            const subjectLabel = !assignment.className
              ? "Select a class first"
              : available.length === 0
                ? "No subjects in this class"
                : assignment.subjects.join(", ") || "Select subject(s)";

            return (
              <div key={index} className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-700">Class {index + 1}</p>
                  {assignments.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove class ${index + 1}`}
                      onClick={() => setAssignments((prev) => prev.filter((_, i) => i !== index))}
                      className="cursor-pointer rounded-md p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  )}
                </div>

                <Field label="Class" required>
                  <ClassSelect
                    value={assignment.className}
                    onChange={(value) => updateAssignment(index, { className: value, subjects: [] })}
                    classes={(classes ?? []).map((c) => c.name).filter((name) => name === assignment.className || !chosen.includes(name))}
                    placeholder={classPlaceholder}
                  />
                </Field>

                <Field label="Subject(s)" required>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="outline" disabled={!available.length} className="w-full justify-start">
                        <span className="truncate">{subjectLabel}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="max-h-60">
                      {available.map((name) => (
                        <DropdownMenuCheckboxItem
                          key={name}
                          checked={assignment.subjects.includes(name)}
                          onSelect={(e) => e.preventDefault()}
                          onCheckedChange={(checked) =>
                            updateAssignment(index, {
                              ...assignment,
                              subjects: checked
                                ? [...assignment.subjects, name]
                                : assignment.subjects.filter((s) => s !== name),
                            })
                          }
                        >
                          {name}
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Field>
              </div>
            );
          })}

          <button
            type="button"
            disabled={!canAddAnother}
            onClick={() => setAssignments((prev) => [...prev, { className: "", subjects: [] }])}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} aria-hidden />
            Add another class
          </button>
        </FormSection>

        <SubmitBar>
          <button
            type="submit"
            disabled={!classes?.length}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 py-3 font-medium text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
            {loading ? "Adding Teacher..." : "Add Teacher"}
          </button>
        </SubmitBar>
      </fieldset>
    </form>
  );
}
