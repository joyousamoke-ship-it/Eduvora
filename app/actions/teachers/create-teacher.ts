"use server";

import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { createClient } from "@/app/lib/supabase/server";

type CreateTeacherParams = {
  fullName: string;
  className: string;
  subjects: string[];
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
    const subjects = Array.isArray(params.subjects) ? params.subjects : [];
    if (!fullName || !email || !params.className || subjects.length === 0) {
      return fail("Name, class, subject and email are required.");
    }
    if (password.length < 8) return fail("Password must be at least 8 characters.");

    // Class and subjects must belong to this school
    const { data: schoolClass, error: classError } = await supabase
      .from("classes")
      .select("class_subjects(subjects(subject_name))")
      .eq("school_id", school.id)
      .eq("class_name", params.className)
      .maybeSingle();
    if (classError) return fail("Could not check the class. Please try again.");
    if (!schoolClass) return fail("Please choose a class from your school.");

    const allowed = new Set(
      (schoolClass.class_subjects as any[]).map((row) => row.subjects?.subject_name)
    );
    if (!subjects.every((name) => allowed.has(name))) {
      return fail("Please choose subjects taught in that class.");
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

    const { error: insertError } = await supabaseAdmin.from("teachers").insert({
      id: authData.user.id,
      school_id: school.id,
      full_name: fullName,
      email,
      class_name: params.className,
      subjects,
      dob: params.dob || null,
    });
    if (insertError) {
      console.error("Save teacher failed", insertError);
      const { error: cleanupError } =
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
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
