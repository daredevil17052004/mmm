"use client";

import React from "react";

export default function BrandSettingsPage() {
  return (
    <div className="min-h-screen bg-black p-4 md:p-12 lg:p-16 w-full flex flex-col items-center">
      <div className="w-full max-w-5xl mt-8 space-y-4">
        <h1 className="text-3xl md:text-4xl font-light text-white tracking-wide">
          Brand settings
        </h1>
        <p className="text-zinc-400">
          Configure brand-level settings and approvals here.
        </p>
      </div>
    </div>
  );
}
