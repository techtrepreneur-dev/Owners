import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardProps = {
    icon: LucideIcon;
    label: string;
    value: string | number;
    note?: string;
    href: string;
    /** the dark card; one per row */
    featured?: boolean;
    /** 0-1: the bar under the number */
    share?: number;
    /** daily counts, oldest first */
    bars?: number[];
};

export default function StatCard({ icon: Icon, label, value, note, href, featured, share, bars }: StatCardProps) {
    const barsMax = Math.max(...(bars ?? []), 1);

    return (
        <Link
            href={href}
            className={cn(
                "group flex min-h-44 flex-col rounded-2xl p-5 transition-shadow hover:shadow-md",
                featured ? "bg-primary-800 text-white" : "bg-white"
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className={cn("flex size-9 items-center justify-center rounded-xl", featured ? "bg-secondary-800 text-primary-800" : "bg-secondary-800/25 text-primary-700")}>
                        <Icon className="size-4.5" />
                    </span>
                    <span className={cn("text-sm font-semibold", featured ? "text-primary-300" : "text-muted-foreground")}>{label}</span>
                </div>
                <span className={cn("flex size-8 items-center justify-center rounded-full border transition-colors", featured ? "border-white/20 group-hover:bg-white/10" : "group-hover:bg-primary-100")}>
                    <ArrowUpRight className="size-4" />
                </span>
            </div>

            <div className="mt-auto flex items-end justify-between gap-4 pt-4">
                <div>
                    <p className="text-4xl font-bold tracking-tight">{value}</p>
                    {note && <p className={cn("mt-1 text-xs", featured ? "text-primary-300" : "text-muted-foreground")}>{note}</p>}
                </div>
                {bars && (
                    <div aria-hidden className="flex h-10 items-end gap-1">
                        {bars.map((count, index) => (
                            <span
                                key={index}
                                className={cn("w-1.5 rounded-t-sm", count ? "bg-secondary-800" : featured ? "bg-white/20" : "bg-primary-200")}
                                style={{ height: `${Math.max((count / barsMax) * 100, 8)}%` }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {share !== undefined && (
                <div aria-hidden className={cn("mt-3 h-1.5 overflow-hidden rounded-full", featured ? "bg-white/15" : "bg-primary-100")}>
                    <div className="h-full rounded-full bg-secondary-800" style={{ width: `${share * 100}%` }} />
                </div>
            )}
        </Link>
    );
}
