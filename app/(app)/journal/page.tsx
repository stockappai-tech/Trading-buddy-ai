import { RecentTradesList } from "@/components/dashboard/recent-trades-list";
import { JournalComposer } from "@/components/journal/journal-composer";
import { Header } from "@/components/layout/header";
import { mockTrades } from "@/lib/mock-data";

export default function JournalPage() {
  return (
    <div className="space-y-8">
      <Header
        eyebrow="Journal"
        title="Journal trades in motion"
        description="Capture entries, exits, notes, and emotions in a structure that stays clean enough for analytics and automation."
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <JournalComposer />
        <RecentTradesList
          title="Recent journal activity"
          description="Visible trade context so journaling stays attached to the right position."
          trades={mockTrades}
        />
      </div>
    </div>
  );
}
