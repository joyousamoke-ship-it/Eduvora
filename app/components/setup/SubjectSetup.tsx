"use client";

import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { completeSubjectSetup } from "@/app/actions/schoolSetup/completeSetup";
import { saveClassSubjects } from "@/app/actions/schoolSetup/saveClassSubjects";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type SchoolClass = {
  id: string;
  class_name: string;
};

type SubjectSetupProps = {
  classes: SchoolClass[];
};

export default function SubjectSetup({ classes }: SubjectSetupProps) {
  // Subjects are stored separately for each class
  const [classSubjects, setClassSubjects] = useState<Record<string, string[]>>({});
  const [subjectInputs, setSubjectInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const classesWithSubjects = classes.filter(
    (c) => (classSubjects[c.id] || []).length > 0
  ).length;

  function addSubject(classId: string) {
    const value = (subjectInputs[classId] || "").trim();
    if (!value) return;

    const current = classSubjects[classId] || [];
    // Prevent duplicate subjects within the same class
    if (current.some((subject) => subject.toLowerCase() === value.toLowerCase())) return;

    setClassSubjects((prev) => ({ ...prev, [classId]: [...current, value] }));
    setSubjectInputs((prev) => ({ ...prev, [classId]: "" }));
  }

  function removeSubject(classId: string, subject: string) {
    setClassSubjects((prev) => ({
      ...prev,
      [classId]: (prev[classId] || []).filter((item) => item !== subject),
    }));
  }

  async function handleSubjectComplete() {
    if (loading) return;
    setLoading(true);

    try {
      const assignments = Object.entries(classSubjects)
        .filter(([, subjects]) => subjects.length > 0)
        .map(([classId, subjects]) => ({ classId, subjects }));

      // Save newly added subjects, if any
      if (assignments.length > 0) {
        const saveResult = await saveClassSubjects(assignments);
        if (!saveResult.success) {
          toast.error(saveResult.message);
          return;
        }
      }

      // Check the database and mark setup as complete
      const result = await completeSubjectSetup();
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.replace("/dashboard");
    } catch (error) {
      console.error("Subject setup error:", error);
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-indigo-50 px-4 py-10 sm:py-12">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="space-y-2 text-center">
          <p className="text-sm font-medium text-indigo-700">Step 2 of 2</p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Set Up Your Subjects</h1>
          <p className="text-slate-600">Add the subjects offered in each class.</p>
          {classes.length > 0 && (
            <p className="text-sm text-slate-500">
              {classesWithSubjects} of {classes.length} classes have subjects
            </p>
          )}
        </div>

        <fieldset disabled={loading} className="min-w-0 space-y-4">
          {classes.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-slate-600">No classes found.</div>
          ) : (
            classes.map((schoolClass, index) => {
              const subjects = classSubjects[schoolClass.id] || [];

              return (
                <details
                  key={schoolClass.id}
                  open={index === 0}
                  className="group rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-indigo-500 sm:p-5 [&::-webkit-details-marker]:hidden">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                          subjects.length > 0 ? "bg-indigo-700 text-white" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {subjects.length > 0 ? <Check size={16} aria-hidden /> : index + 1}
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate font-semibold text-slate-900">{schoolClass.class_name}</h2>
                        <p className="text-sm text-slate-500">
                          {subjects.length === 0
                            ? "No subjects added yet"
                            : `${subjects.length} ${subjects.length === 1 ? "subject" : "subjects"} added`}
                        </p>
                      </div>
                    </div>

                    <ChevronDown
                      size={20}
                      aria-hidden
                      className="shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>

                  <div className="space-y-4 border-t border-slate-100 p-4 sm:p-5">
                    <div className="flex gap-2">
                      <input
                        aria-label={`Subject name for ${schoolClass.class_name}`}
                        value={subjectInputs[schoolClass.id] || ""}
                        onChange={(e) =>
                          setSubjectInputs((prev) => ({ ...prev, [schoolClass.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addSubject(schoolClass.id);
                          }
                        }}
                        placeholder="Enter subject name"
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-700 focus:ring-2 focus:ring-indigo-200"
                      />
                      <button
                        type="button"
                        onClick={() => addSubject(schoolClass.id)}
                        className="cursor-pointer rounded-xl bg-indigo-700 px-5 text-sm font-medium text-white hover:bg-indigo-800"
                      >
                        Add
                      </button>
                    </div>

                    {subjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {subjects.map((subject) => (
                          <span
                            key={subject}
                            className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm text-indigo-700"
                          >
                            {subject}
                            <button
                              type="button"
                              onClick={() => removeSubject(schoolClass.id, subject)}
                              className="cursor-pointer font-semibold hover:text-red-600"
                              aria-label={`Remove ${subject}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">Add the subjects taught in this class.</p>
                    )}
                  </div>
                </details>
              );
            })
          )}

          <button
            type="button"
            onClick={handleSubjectComplete}
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-indigo-700 py-3.5 font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Finishing..." : "Finish setup"}
          </button>
        </fieldset>
      </div>
    </div>
  );
}
