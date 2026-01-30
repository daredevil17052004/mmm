"use client";

import React from "react";
import { Megaphone, Eye, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOnboarding } from "@/_providers/onboarding-provider";
import { ProgressSection } from "../_components/progress-section";
import { DashboardCard } from "../_components/dashboard-card";

export default function BrandDashboardPage() {
  const router = useRouter();
  const { brand } = useOnboarding();

  const brandName = brand?.brand_name || "Onesol";

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 w-full">
      <div className="w-full max-w-7xl mx-auto space-y-16 mt-8">

        {/* Header Section */}
        <div className="space-y-8 text-left">
          <h1 className="text-4xl md:text-5xl font-light text-white tracking-wide">
            {brandName}&rsquo;s brand journey
          </h1>

          <div className="w-full">
            <ProgressSection progress={78} />
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DashboardCard
            title="Verbal Identity"
            icon={Megaphone}
            onClick={() => router.push("/dashboard/brand/verbal")}
          />
          <DashboardCard
            title="Visual Identity"
            icon={Eye}
            onClick={() => router.push("/dashboard/brand/visual")}
          />
          <DashboardCard
            title="Audience"
            icon={Users}
            onClick={() => router.push("/dashboard/brand/audience")}
          />
        </div>

      </div>
    </div>
  );
}
