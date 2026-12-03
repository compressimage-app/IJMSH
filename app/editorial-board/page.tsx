import type { Metadata } from "next";
import { Award, MapPin } from "lucide-react";
import { getEditorialBoard } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site";
import { Card, Badge } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Editorial Board",
  description: `Editor-in-Chief and Editorial Board members of the ${SITE_CONFIG.name} (${SITE_CONFIG.shortName}).`,
  alternates: { canonical: "/editorial-board/" },
};

export default function EditorialBoardPage() {
  const board = getEditorialBoard();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <header className="border-b-2 border-[var(--gold)] pb-6">
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--gold-text)]">
          Governance &amp; Peer Review
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--navy)] sm:text-4xl">
          Editorial Board
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--muted)]">
          Editor-in-Chief and editorial board members guiding scholarly standards across science,
          humanities, and multidisciplinary research.
        </p>
      </header>

      {/* Featured Editor-in-Chief Card */}
      <Card className="border-[var(--gold)]/50 bg-[var(--chip)] p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="gold">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{board.editorInChief.role}</span>
            </Badge>
            <h2 className="mt-3 font-display text-2xl font-bold text-[var(--navy)] sm:text-3xl">
              {board.editorInChief.name}
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[var(--muted)]">
            <MapPin className="h-4 w-4 text-[var(--gold-text)]" aria-hidden="true" />
            <span>{board.editorInChief.location}</span>
          </p>
        </div>
      </Card>

      {/* Board Members Grid */}
      <section aria-label="Editorial board members">
        <h2 className="font-display text-2xl font-bold text-[var(--navy)]">Board Members</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {board.members.map((member) => (
            <Card key={member.name} className="p-5 hover:-translate-y-0.5 hover:shadow-md">
              <Badge variant="outline">{member.discipline}</Badge>
              <h3 className="mt-3 font-display text-lg font-bold text-[var(--navy)]">
                {member.name}
              </h3>
              <p className="mt-1.5 font-sans text-sm leading-relaxed text-[var(--muted)]">
                {member.institution}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
