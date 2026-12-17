"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DOBPicker } from "../dob";
import { GenderSelect } from "../gender";
import { createStudent } from "@/app/actions/students/create-students";
import { createClient } from "@/app/lib/client";

const EMPTY = { fullName: "", className: "", email: "", password: "", address: "", parent_name: "", parent_number: "" };

const FIELDS: { key: keyof typeof EMPTY; label: string; type?: string; required?: boolean }[] = [
  { key: "fullName", label: "Student name", required: true },
  { key: "className", label: "Class", required: true },
  { key: "email", label: "Student email", type: "email", required: true },
  { key: "password", label: "Student password (8+ characters)", type: "password", required: true },
  { key: "address", label: "Home address" },
  { key: "parent_name", label: "Parent name" },
  { key: "parent_number", label: "Parent number", type: "tel" },
];

const inputClass = "mt-1 w-full border p-2 rounded bg-white user-invalid:border-red-500";

export default function AddStudents({
  schoolId,
  onPendingChange,
}: {
  schoolId: string;
  onPendingChange?: (pending: boolean) => void;
}) {
  const [values, setValues] = useState(EMPTY);
  const [dob, setDob] = useState<Date | undefined>();
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);
  // null while loading
  const [classes, setClasses] = useState<string[] | null>(null);
  const [classError, setClassError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function loadClasses() {
      const { data, error } = await createClient()
        .from("classes")
        .select("class_name")
        .eq("school_id", schoolId);
      if (error) throw error;
      setClasses(
        data
          .map((c) => c.class_name as string)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      );
    }
    loadClasses().catch(() => setClassError(true));
  }, [schoolId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    onPendingChange?.(true);

    try {
      const result = await createStudent({
        schoolId,
        ...values,
        gender,
        dob: dob?.toISOString().split("T")[0],
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`Student created successfully (${result.studentCode})`);
      setValues(EMPTY);
      setGender("");
      setDob(undefined);
      router.refresh();
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
      onPendingChange?.(false);
    }
  }

  const update = (key: keyof typeof EMPTY, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  return (
    <form onSubmit={handleSubmit} aria-busy={loading} className="max-h-[70vh] overflow-y-auto p-1">
      <fieldset disabled={loading} className="space-y-4">
        {FIELDS.map((field) => (
          <label key={field.key} className="block text-sm text-slate-700">
            {field.label}
            {field.required && <span className="text-red-500"> *</span>}
            {field.key === "className" ? (
              <select
                required
                disabled={!classes?.length}
                value={values.className}
                onChange={(e) => update("className", e.target.value)}
                className={inputClass}
              >
                <option value="">
                  {classError
                    ? "Could not load classes"
                    : classes === null
                      ? "Loading classes..."
                      : classes.length === 0
                        ? "No classes yet"
                        : "Select a class"}
                </option>
                {classes?.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type ?? "text"}
                required={field.required}
                minLength={field.key === "password" ? 8 : undefined}
                value={values[field.key]}
                onChange={(e) => update(field.key, e.target.value)}
                className={inputClass}
              />
            )}
          </label>
        ))}

        {classError && (
          <p role="alert" className="text-sm text-red-500">
            Close this window and open it again to retry.
          </p>
        )}

        <GenderSelect value={gender} onChange={setGender} />
        <DOBPicker value={dob} onChange={setDob} />

        <button
          type="submit"
          disabled={!classes?.length}
          className="w-full bg-indigo-600 text-white p-2 rounded disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          {loading ? "Adding Student..." : "Add Student"}
        </button>
      </fieldset>
    </form>
  );
}
