import { cn } from "@/lib/utils";
import type { propertyResponseType } from "@/utils/types";

const tones = {
    green: "bg-green-100 text-green-800",
    gold: "bg-secondary-800/25 text-primary-700",
    blue: "bg-blue-100 text-blue-800",
    red: "bg-red-100 text-red-700",
    gray: "bg-primary-100 text-primary-600",
    dark: "bg-primary-700 text-primary-50",
};

const statusTones: Record<string, keyof typeof tones> = {
    // applications
    Pending: "gold",
    Approved: "green",
    Denied: "red",
    Closed: "dark",
    // properties
    Live: "green",
    Engaged: "blue",
    "Awaiting payment": "gold",
    Inactive: "gray",
};

/** What a property's flags mean to a person. */
export const getPropertyStatus = (property: propertyResponseType) => {
    if (property.pendingStatus) return "Awaiting payment";
    if (!property.activeStatus) return "Inactive";
    if (!property.availStatus) return "Engaged";
    return "Live";
};

export default function StatusBadge({ status, className }: { status: string; className?: string }) {
    return (
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap", tones[statusTones[status] ?? "gray"], className)}>
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {status}
        </span>
    );
}
