"use server";

import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { createClient } from "@/app/lib/supabase/server";

type CreateStudentParams = {
  schoolId: string;
  fullName: string;
  className: string;
  email: string;
  password: string;
  gender: string;
  dob?: string;
  address: string;
  parent_name: string;
  parent_number: string;
};

const fail = (error: string) => ({ success: false as const, error });

export async function createStudent(params: CreateStudentParams) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return fail("Please log in again.");

    // RLS only returns the caller's own school
    const { data: school } = await supabase
      .from("schools")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();
    if (!school || params.schoolId !== school.id) {
      return fail("You are not allowed to add students.");
    }

    const fullName = String(params.fullName ?? "").trim();
    const className = String(params.className ?? "");
    const email = String(params.email ?? "").trim();
    const password = String(params.password ?? "");
    if (!fullName || !className || !email) {
      return fail("Name, class and email are required.");
    }
    if (password.length < 8) {
      return fail("Password must be at least 8 characters.");
    }

    // The class must be one of this school's classes
    const { data: schoolClass, error: classError } = await supabase
      .from("classes")
      .select("id")
      .eq("school_id", school.id)
      .eq("class_name", className)
      .maybeSingle();
    if (classError) return fail("Could not check the class. Please try again.");
    if (!schoolClass) return fail("Please choose a class from your school.");

    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, role: "student" },
      });
    if (authError || !authData.user) {
      console.error("Create user failed", authError);
      return fail(
        authError?.code === "email_exists"
          ? "That email is already in use."
          : "Could not create the student login."
      );
    }

    const { data: studentCode, error: codeError } = await supabaseAdmin.rpc(
      "next_student_code",
      { p_school: school.id }
    );

    const { error: studentError } = codeError
      ? { error: codeError }
      : await supabaseAdmin.from("students").insert({
          id: authData.user.id,
          school_id: school.id,
          student_id: studentCode,
          full_name: fullName,
          email,
          class_name: className,
          gender: params.gender,
          dob: params.dob || null,
          address: params.address,
          parent_name: params.parent_name,
          parent_number: params.parent_number,
        });

    if (studentError) {
      console.error("Save student failed", studentError);
      const { error: cleanupError } =
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      if (cleanupError) console.error("Cleanup failed", cleanupError);
      return fail("Could not save the student. Please try again.");
    }

    return { success: true as const, studentCode: studentCode as string };
  } catch (error) {
    console.error("createStudent failed", error);
    return fail("Something went wrong. Please try again.");
  }
}
