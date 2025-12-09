"use client";

import { Period } from "@/types/subject";
import { Dropdown, DropdownOption } from "./Dropdown";

interface PeriodFilterProps {
  periods: Period[];
  selectedPeriodId?: string;
  onPeriodChange?: (periodId: string) => void;
  className?: string;
}

export function PeriodFilter({
  periods,
  selectedPeriodId,
  onPeriodChange,
  className = "",
}: PeriodFilterProps) {
  const options: DropdownOption<string>[] = periods.map((period) => ({
    value: period.id,
    label: period.label,
  }));

  return (
    <Dropdown
      options={options}
      value={selectedPeriodId || periods[0]?.id || ""}
      onChange={(value) => onPeriodChange?.(value)}
      className={className}
    />
  );
}

