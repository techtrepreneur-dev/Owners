import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import StatusBadge from "@/components/StatusBadge";
import type { applicationDetailResponseType } from "@/utils/types";

const shortDate = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** The five newest applications, whatever their status. */
export default function RecentApplications({ applications }: { applications: applicationDetailResponseType[] }) {
    const recent = [...applications].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

    return (
        <section className="rounded-2xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">Recent applications</h2>
                <Link href="/managers/applications" aria-label="All applications" className="flex size-8 items-center justify-center rounded-full border transition-colors hover:bg-primary-100">
                    <ArrowUpRight className="size-4" />
                </Link>
            </div>

            {recent.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No applications yet</p>}

            <ul className="space-y-2">
                {recent.map((application) => (
                    <li key={application.id} className="flex items-center gap-3 rounded-xl bg-primary-100/70 p-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold uppercase">
                            {application.name.slice(0, 2)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold">{application.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{application.property.name} · {shortDate(application.createdAt)}</p>
                        </div>
                        <StatusBadge status={application.status} className="bg-white" />
                    </li>
                ))}
            </ul>
        </section>
    );
}
