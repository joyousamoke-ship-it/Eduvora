"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DOBPicker } from "../dob";
import { ClassSelect } from "../classselect";
import { createTeacher } from "@/app/actions/teachers/create-teacher";
import { createClient } from "@/app/lib/client";

const EMPTY = { fullName: "", className: "", email: "", password: "" };

const FIELDS = [
  { key: "fullName", label: "Teacher name", type: "text" },
  { key: "email", label: "Teacher email", type: "email" },
  { key: "password", label: "Teacher password (8+ characters)", type: "password" },
] as const;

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
      <fieldset disabled={loading} className="space-y-4">
        {FIELDS.map((field) => (
          <label key={field.key} className="block text-sm text-slate-700">
            {field.label}
            <span className="text-red-500"> *</span>
            <Input
              type={field.type}
              required
              minLength={field.key === "password" ? 8 : undefined}
              value={values[field.key]}
              onChange={(e) => update(field.key, e.target.value)}
              className="mt-1"
            />
          </label>
        ))}

        <ClassSelect
          value={values.className}
          onChange={(value) => {
            update("className", value);
            setSubjects([]);
          }}
          classes={classes?.map((c) => c.name) ?? []}
          placeholder={classPlaceholder}
        />
        {classError && (
          <p role="alert" className="text-sm text-red-500">
            Close this window and open it again to retry.
          </p>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" disabled={!available.length} className="w-full justify-start font-normal">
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

        <DOBPicker value={dob} onChange={setDob} />

        <Button type="submit" disabled={!classes?.length} className="w-full bg-indigo-600 hover:bg-indigo-700">
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          {loading ? "Adding Teacher..." : "Add Teacher"}
        </Button>
      </fieldset>
    </form>
  );
}
