"use server";

import { getSchool } from "@/app/lib/db/schooldata";
import { createClient } from "@/app/lib/supabase/server";

type CreateClassParams = {
  className: string[];
};

export async function createClasses({ className }: CreateClassParams) {
  try {
    const school = await getSchool();
    if (!school) return { success: false, error: "School not found." };

    const supabase = await createClient();
    const { data: existing, error: readError } = await supabase
      .from("classes")
      .select("class_name")
      .eq("school_id", school.id);
    if (readError) throw readError;

    const taken = new Set(existing.map((c) => c.class_name.toLowerCase()));
    const rows = [];
    for (const item of className) {
      const name = item.trim();
      if (!name || taken.has(name.toLowerCase())) continue;
      taken.add(name.toLowerCase());
      rows.push({ school_id: school.id, class_name: name });
    }

    if (rows.length > 0) {
      const { error } = await supabase.from("classes").insert(rows);
      if (error) throw error;
    }

    return { success: true };
  } catch (error) {
    console.error("createClasses failed", error);
    return { success: false, error: "Could not save your classes." };
  }
}
