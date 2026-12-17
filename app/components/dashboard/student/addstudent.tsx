"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DOBPicker } from "../dob";
import { GenderSelect } from "../gender";
import { createStudent } from "@/app/actions/students/create-students";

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
  const router = useRouter();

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

  return (
    <form onSubmit={handleSubmit} aria-busy={loading} className="max-h-[70vh] overflow-y-auto p-1">
      <fieldset disabled={loading} className="space-y-4">
        {FIELDS.map((field) => (
          <label key={field.key} className="block text-sm text-slate-700">
            {field.label}
            {field.required && <span className="text-red-500"> *</span>}
            <input
              type={field.type ?? "text"}
              required={field.required}
              minLength={field.key === "password" ? 8 : undefined}
              value={values[field.key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
              className="mt-1 w-full border p-2 rounded user-invalid:border-red-500"
            />
          </label>
        ))}

        <GenderSelect value={gender} onChange={setGender} />
        <DOBPicker value={dob} onChange={setDob} />

        <button
          type="submit"
          className="w-full bg-indigo-600 text-white p-2 rounded disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          {loading ? "Adding Student..." : "Add Student"}
        </button>
      </fieldset>
    </form>
  );
}
