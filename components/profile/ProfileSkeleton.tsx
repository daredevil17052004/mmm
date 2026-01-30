"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const ProfileSkeleton = () => {
  return (
    <div className="min-h-full">
      {/* Brand gradient bottom border */}
      <div
        className="fixed bottom-0 left-0 right-0 h-1 z-50"
        style={{
          background: "linear-gradient(to right, #CC3B3B, #AA378C, #65ADE0)",
        }}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <div className="space-y-8">
          {/* Tabs skeleton */}
          <div className="grid w-full grid-cols-3 bg-zinc-800/60 border border-zinc-700/50 rounded-full backdrop-blur-sm p-1 ">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-center gap-2 py-3 px-4"
              >
                <Skeleton className="h-4 w-4 rounded bg-zinc-700" />
                <Skeleton className="h-4 w-16 rounded bg-zinc-700 hidden sm:block" />
              </div>
            ))}
          </div>

          {/* Content skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Info Card */}
            <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
              <CardHeader>
                <Skeleton className="h-5 w-48 bg-zinc-700" />
                <Skeleton className="h-4 w-40 bg-zinc-700 mt-2" />
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <Skeleton className="h-16 w-16 rounded-full bg-zinc-700" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24 bg-zinc-700" />
                    <Skeleton className="h-3 w-28 bg-zinc-700" />
                  </div>
                </div>

                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24 bg-zinc-700" />
                    <Skeleton className="h-11 w-full rounded-full bg-zinc-800/80" />
                  </div>
                ))}

                <Skeleton className="h-11 w-full rounded-full bg-zinc-700" />
              </CardContent>
            </Card>

            {/* Subscription Card */}
            <Card className="bg-zinc-900/60 rounded-2xl border border-zinc-800/50 backdrop-blur-sm">
              <CardHeader>
                <Skeleton className="h-5 w-52 bg-zinc-700" />
                <Skeleton className="h-4 w-44 bg-zinc-700 mt-2" />
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 bg-zinc-700/30 rounded-lg"
                  >
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-28 bg-zinc-600" />
                      <Skeleton className="h-3 w-20 bg-zinc-600" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full bg-zinc-600" />
                  </div>
                ))}

                <Skeleton className="h-11 w-full rounded-full bg-zinc-700" />
                <Skeleton className="h-11 w-full rounded-full bg-zinc-700" />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfileSkeleton;
