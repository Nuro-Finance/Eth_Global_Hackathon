"use client";

import { useTranslations } from "next-intl";
import { PageHeader, Greeting } from "@/components";
import QuickActions from "./components/QuickActions";
import { DateRangePicker } from "@/components/dateRangePicker";
import { useDashboardDateRange } from "../../context/DashboardDateRangeContext";

export default function DashboardHeader() {
  const t = useTranslations("Dashboard");
  const { dateRange, setDateRange } = useDashboardDateRange();

  return (
    <PageHeader
      leftSection={<Greeting />}
      rightSection={
        <div className="flex items-center gap-3">
          <QuickActions />
        </div>
      }
    />
  );
}
