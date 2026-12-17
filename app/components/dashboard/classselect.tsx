"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ClassSelect({
  value,
  onChange,
  classes,
  placeholder,
}: {
  value?: string;
  onChange: (value: string) => void;
  classes: string[];
  placeholder: string;
}) {
  return (
    <Select value={value} onValueChange={onChange} disabled={!classes.length}>
      <SelectTrigger className="w-full" aria-label="Class">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>

      <SelectContent>
        {classes.map((name) => (
          <SelectItem key={name} value={name}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
