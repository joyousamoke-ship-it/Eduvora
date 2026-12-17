"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { createClient } from "@/app/lib/client";
import { RegisterSchema, type RegisterType } from "@/app/lib/validations/register";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none placeholder:text-gray-400 focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-200 aria-invalid:border-red-500";

export function RegisterForm() {
  const [role, setRole] = useState<"school" | "private tutor">("school");
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterType | "confirm", string[]>>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setErrors({});

    const result = RegisterSchema.safeParse(values);
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }
    if (values.password !== values.confirm) {
      setErrors({ confirm: ["Passwords do not match"] });
      return;
    }

    setLoading(true);
    try {
      // The database creates the school in the same transaction as the account
      const { error } = await createClient().auth.signUp({
        email: values.email,
        password: values.password,
        options: { data: { full_name: values.name, school_name: values.name, role } },
      });
      if (error) {
        toast.error(
          error.code === "user_already_exists"
            ? "An account with this email already exists."
            : "We could not create your account. Please try again."
        );
        return;
      }
      toast.success("Account created successfully");
      router.push("/login");
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { key: "name", type: "text", label: role === "school" ? "School name" : "Full name" },
    { key: "email", type: "email", label: "Email address" },
    { key: "password", type: "password", label: "Password" },
    { key: "confirm", type: "password", label: "Confirm password" },
  ] as const;

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/40 bg-white p-6 shadow-sm">
      <div className="flex rounded-xl bg-slate-100 p-1">
        {(["school", "private tutor"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={role === option}
            disabled={loading}
            onClick={() => setRole(option)}
            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm capitalize transition ${
              role === option ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <form noValidate onSubmit={handleRegister} className="mt-6 space-y-4">
        {fields.map(({ key, type, label }) => (
          <div key={key}>
            <input
              type={type}
              aria-label={label}
              aria-invalid={!!errors[key]}
              aria-describedby={errors[key] ? `${key}-error` : undefined}
              placeholder={label}
              value={values[key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
              className={inputClass}
            />
            {errors[key] && (
              <p id={`${key}-error`} role="alert" className="mt-1 text-sm text-red-500">
                {errors[key]?.[0]}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#4F46E5] py-3 font-medium text-white transition disabled:opacity-50"
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          )}
          {loading ? "Creating..." : "Create Account"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-indigo-700">
          Login
        </Link>
      </p>
    </div>
  );
}
