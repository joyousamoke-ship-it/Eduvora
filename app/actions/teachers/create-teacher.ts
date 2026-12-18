"use server";

import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { createClient } from "@/app/lib/supabase/server";

type Assignment = { className: string; subjects: string[] };

type CreateTeacherParams = {
  fullName: string;
  assignments: Assignment[];
  dob?: string;
  email: string;
  password: string;
};

const fail = (error: string) => ({ success: false as const, error });

export async function createTeacher(params: CreateTeacherParams) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return fail("Please log in again.");

    // The school comes from the session, never from the browser
    const { data: school } = await supabase
      .from("schools")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();
    if (!school) return fail("You are not allowed to add teachers.");

    const fullName = String(params.fullName ?? "").trim();
    const email = String(params.email ?? "").trim();
    const password = String(params.password ?? "");
    const assignments = Array.isArray(params.assignments) ? params.assignments : [];
    if (!fullName || !email || assignments.length === 0) {
      return fail("Name, email and at least one class are required.");
    }
    if (password.length < 8) return fail("Password must be at least 8 characters.");

    // Every class and subject must belong to this school
    const { data: schoolClasses, error: classError } = await supabase
      .from("classes")
      .select("id, class_name, class_subjects(subjects(subject_name))")
      .eq("school_id", school.id);
    if (classError) return fail("Could not check the classes. Please try again.");

    const byName = new Map(
      (schoolClasses as any[]).map((c) => [
        c.class_name as string,
        {
          id: c.id as string,
          subjects: new Set<string>(
            c.class_subjects.map((row: any) => row.subjects?.subject_name).filter(Boolean)
          ),
        },
      ])
    );

    const rows: { class_id: string; subjects: string[] }[] = [];
    const seen = new Set<string>();
    for (const item of assignments) {
      const schoolClass = byName.get(item.className);
      if (!schoolClass) return fail("Please choose classes from your school.");
      if (seen.has(schoolClass.id)) return fail("A class can only be added once.");
      seen.add(schoolClass.id);

      const subjects = Array.isArray(item.subjects) ? item.subjects : [];
      if (subjects.length === 0) return fail(`Choose a subject for ${item.className}.`);
      if (!subjects.every((name) => schoolClass.subjects.has(name))) {
        return fail(`Please choose subjects taught in ${item.className}.`);
      }
      rows.push({ class_id: schoolClass.id, subjects });
    }

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, role: "teacher" },
      });
    if (authError || !authData.user) {
      console.error("Create teacher login failed", authError);
      return fail(
        authError?.code === "email_exists"
          ? "That email is already in use."
          : "Could not create the teacher login."
      );
    }
    const teacherId = authData.user.id;

    const { error: insertError } = await supabaseAdmin.from("teachers").insert({
      id: teacherId,
      school_id: school.id,
      full_name: fullName,
      email,
      dob: params.dob || null,
    });

    const { error: assignError } = insertError
      ? { error: insertError }
      : await supabaseAdmin.from("teacher_classes").insert(
          rows.map((row) => ({ ...row, teacher_id: teacherId, school_id: school.id }))
        );

    if (insertError || assignError) {
      console.error("Save teacher failed", insertError ?? assignError);
      // Undo everything created so far
      await supabaseAdmin.from("teachers").delete().eq("id", teacherId);
      const { error: cleanupError } = await supabaseAdmin.auth.admin.deleteUser(teacherId);
      if (cleanupError) console.error("Cleanup failed", cleanupError);
      return fail("Could not save the teacher. Please try again.");
    }

    // Keep the dashboard count in step with the real rows
    const { count } = await supabaseAdmin
      .from("teachers")
      .select("id", { count: "exact", head: true })
      .eq("school_id", school.id);
    if (count !== null) {
      const { error } = await supabaseAdmin
        .from("schools")
        .update({ teacher_counter: count })
        .eq("id", school.id);
      if (error) console.error("Teacher count update failed", error);
    }

    return { success: true as const };
  } catch (error) {
    console.error("createTeacher failed", error);
    return fail("Something went wrong. Please try again.");
  }
}
