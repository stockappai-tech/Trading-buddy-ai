"use client";

import { BottomTabBar } from "@/components/layout/bottom-tab-bar";
import { SubscriptionProvider } from "@/lib/hooks/useSubscription";

export default function AppLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SubscriptionProvider>
      <div className="min-h-screen">
        <div className="mx-auto min-h-screen w-full max-w-md px-4 pb-28 pt-4 lg:max-w-7xl lg:px-6 lg:pb-6">
          <div className="min-h-[calc(100vh-2rem)] lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
            <BottomTabBar />
            <main className="surface-panel glass-highlight flex-1 p-5 md:p-6 lg:min-h-[calc(100vh-3rem)] lg:p-8">
              {children}
            </main>
          </div>
        </div>
      </div>
    </SubscriptionProvider>
  );
}
