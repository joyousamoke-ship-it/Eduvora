"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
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

const EMPTY = { fullName: "", className: "", email: "", password: "" };
const plainInput = inputClass.replace("mt-1.5 ", "");

type SchoolClass = { name: string; subjects: string[] };

export default function AddTeachers({
  schoolId,
  onPendingChange,
}: {
  schoolId: string;
  onPendingChange?: (pending: boolean) => void;
}) {
  const [values, setValues] = useState(EMPTY);
  const [subjects, setSubjects] = useState<string[]>([]);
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

  const available = classes?.find((c) => c.name === values.className)?.subjects ?? [];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!values.className || subjects.length === 0) {
      toast.error("Please select a class and at least one subject.");
      return;
    }
    setLoading(true);
    onPendingChange?.(true);

    try {
      const result = await createTeacher({
        ...values,
        subjects,
        dob: dob ? format(dob, "yyyy-MM-dd") : undefined,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Teacher added successfully");
      setValues(EMPTY);
      setSubjects([]);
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

  const subjectLabel = !values.className
    ? "Select a class first"
    : available.length === 0
      ? "No subjects in this class"
      : subjects.join(", ") || "Select subject(s)";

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

        <FormSection title="Teaching">
          <Field label="Class" required>
            <ClassSelect
              value={values.className}
              onChange={(value) => {
                update("className", value);
                setSubjects([]);
              }}
              classes={classes?.map((c) => c.name) ?? []}
              placeholder={classPlaceholder}
            />
          </Field>
          {classError && (
            <p role="alert" className="text-sm text-red-500">
              Close this window and open it again to retry.
            </p>
          )}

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
                    checked={subjects.includes(name)}
                    onSelect={(e) => e.preventDefault()}
                    onCheckedChange={(checked) =>
                      setSubjects((prev) => (checked ? [...prev, name] : prev.filter((s) => s !== name)))
                    }
                  >
                    {name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </Field>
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
