"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "../lib/client";
import { createClasses } from "../actions/schoolSetup/addClasses";

const SCHOOL_CLASSES: Record<string, string[]> = {
  Nursery: ["Nursery 1", "Nursery 2"],
  Primary: ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6"],
  Secondary: ["JSS1", "JSS2", "JSS3", "SSS1", "SSS2", "SSS3"],
};

const toggle = (list: string[], item: string) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

export default function SetupAcc() {
  const [schoolTypes, setSchoolTypes] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [customClass, setCustomClass] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const available = schoolTypes.flatMap((type) => SCHOOL_CLASSES[type]);

  // Finished schools leave this page. Login and ownership are checked in layout.tsx
  useEffect(() => {
    async function checkSetup() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from("schools")
        .select("setup_completed")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      if (data?.setup_completed) router.replace("/dashboard");
    }
    checkSetup().catch(() => toast.error("Could not check your setup. Please refresh."));
  }, [router]);

  function addCustomClass() {
    const value = customClass.trim();
    if (!value) return;
    if (!selected.includes(value)) setSelected((prev) => [...prev, value]);
    setCustomClass("");
  }

  async function handleSubmit() {
    if (loading) return;
    setLoading(true);
    try {
      const result = await createClasses({ className: selected });
      if (!result.success) {
        toast.error(result.error ?? "Could not save your classes.");
        return;
      }
      router.push("/setup-account/subjects");
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-indigo-50 flex justify-center px-4 py-12">
      <div className="w-full max-w-3xl space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">Set Up Your School Account</h1>
          <p className="text-slate-600">Configure classes and subjects before adding students and teachers</p>
        </div>

        <fieldset disabled={loading} className="space-y-10">
          <section className="bg-white rounded-xl shadow p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-800">School Type</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.keys(SCHOOL_CLASSES).map((type) => (
                <label key={type} className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-indigo-50">
                  <input type="checkbox" checked={schoolTypes.includes(type)} onChange={() => setSchoolTypes((prev) => toggle(prev, type))} />
                  <span className="text-slate-700">{type}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl shadow p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-800">Classes</h2>

            {available.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {available.map((name) => (
                  <label key={name} className="flex items-center gap-2 p-2 border rounded-lg hover:bg-indigo-50 cursor-pointer">
                    <input type="checkbox" checked={selected.includes(name)} onChange={() => setSelected((prev) => toggle(prev, name))} />
                    <span className="text-slate-700 text-sm">{name}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                aria-label="Custom class name"
                value={customClass}
                onChange={(e) => setCustomClass(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCustomClass()}
                placeholder="Add custom class"
                className="min-w-0 flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button type="button" onClick={addCustomClass} className="bg-indigo-700 cursor-pointer text-white px-4 rounded-lg">
                Add
              </button>
            </div>

            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {selected.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-label={`Remove ${item}`}
                    onClick={() => setSelected((prev) => toggle(prev, item))}
                    className="px-3 py-1 text-sm cursor-pointer bg-indigo-100 text-indigo-700 rounded-full hover:bg-indigo-200"
                  >
                    {item} ×
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || selected.length < 1}
              className="w-full rounded-xl bg-indigo-700 py-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </section>
        </fieldset>
      </div>
    </div>
  );
}
