"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CreditCard, Loader2, MoreHorizontal, Pen, Trash } from "lucide-react";

import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import StatusBadge, { getPropertyStatus } from "@/components/StatusBadge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useCreatePayment from "@/hooks/payments/useCreatePayment";
import useDeleteProperty from "@/hooks/properties/useDeleteProperty";
import { cn, resolveMediaUrl } from "@/lib/utils";
import { parseMedia } from "@/utils/helpers/media";
import type { propertyResponseType } from "@/utils/types";

const ROWS = 6;

const tabs = [
    { label: "All", matches: () => true },
    { label: "Active", matches: (property: propertyResponseType) => !property.pendingStatus && property.activeStatus },
    { label: "Awaiting payment", matches: (property: propertyResponseType) => property.pendingStatus },
    { label: "Inactive", matches: (property: propertyResponseType) => !property.pendingStatus && !property.activeStatus },
];

export default function PropertiesTable({ properties }: { properties: propertyResponseType[] }) {
    const [activeTab, setActiveTab] = useState(0);
    const rows = properties.filter(tabs[activeTab].matches);

    return (
        <section className="rounded-2xl bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                <h2 className="text-lg font-bold">Properties</h2>
                <div role="group" aria-label="Filter properties" className="flex flex-wrap gap-2">
                    {tabs.map((tab, index) => (
                        <button
                            key={tab.label}
                            type="button"
                            aria-pressed={index === activeTab}
                            onClick={() => setActiveTab(index)}
                            className={cn(
                                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                                index === activeTab ? "border-primary-700 bg-primary-700 text-white" : "hover:bg-primary-100"
                            )}
                        >
                            {tab.label}
                            <span className={cn("rounded-full px-1.5", index === activeTab ? "bg-secondary-800 text-primary-800" : "bg-primary-100")}>
                                {properties.filter(tab.matches).length}
                            </span>
                        </button>
                    ))}
                </div>
                <Link href="/managers/properties" className="ml-auto text-sm font-bold underline-offset-4 hover:underline">View all</Link>
            </div>

            {rows.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted-foreground">
                    {properties.length === 0 ? "You don't have any properties yet" : "No properties here"}
                </p>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            {["Property", "Type", "Price / year", "Status"].map((heading) => (
                                <TableHead key={heading} className="text-xs text-muted-foreground">{heading}</TableHead>
                            ))}
                            <TableHead><span className="sr-only">Actions</span></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.slice(0, ROWS).map((property) => <PropertyRow key={property.id} property={property} />)}
                    </TableBody>
                </Table>
            )}
        </section>
    );
}

// Same actions as the property card: open/edit, retry the listing payment, delete.
function PropertyRow({ property }: { property: propertyResponseType }) {
    const { mutate: createPayment, isPending: isPaying } = useCreatePayment();
    const { mutate: deleteProperty, isPending: isDeleting } = useDeleteProperty();
    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" });

    const cover = parseMedia(property.mediaUrls).find((item) => item.mediaType === "image");
    const href = `/managers/properties/${property.id}`;

    return (
        <TableRow>
            <TableCell className="py-3">
                <Link href={href} className="flex items-center gap-3">
                    <Image
                        src={resolveMediaUrl(cover?.key) || "/placeholder.jpg"}
                        alt=""
                        width={96}
                        height={96}
                        className="size-12 shrink-0 rounded-xl object-cover"
                    />
                    <span className="min-w-0">
                        <span className="block max-w-56 truncate font-bold">{property.name}</span>
                        <span className="block max-w-56 truncate text-xs text-muted-foreground">{property.location?.address}</span>
                    </span>
                </Link>
            </TableCell>
            <TableCell className="capitalize">{property.propertyType}</TableCell>
            <TableCell className="font-bold tabular-nums">₦{(Math.round(property.pricePerMonth) * 12).toLocaleString()}</TableCell>
            <TableCell><StatusBadge status={getPropertyStatus(property)} /></TableCell>
            <TableCell className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Actions for ${property.name}`} className="rounded-full p-2 hover:bg-primary-100">
                        {isPaying || isDeleting ? <Loader2 className="size-4 animate-spin" /> : <MoreHorizontal className="size-4" />}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl p-1.5">
                        <DropdownMenuItem asChild className="cursor-pointer rounded-lg"><Link href={href}><Pen /> Open and edit</Link></DropdownMenuItem>
                        {property.pendingStatus && (
                            <DropdownMenuItem disabled={isPaying} className="cursor-pointer rounded-lg" onClick={() => createPayment({ type: "property", propertyId: property.id })}>
                                <CreditCard /> Retry Payment
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem variant="destructive" className="cursor-pointer rounded-lg" onClick={() => setDialogOpen({ open: true, type: "delete" })}>
                            <Trash /> Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                {dialogOpen.open && (
                    <ConfirmActionDialog
                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                        text={{ header: "Delete Property", description: "This action cannot be reversed, are you sure?" }}
                        action={() => {
                            deleteProperty(property.id);
                            setDialogOpen({ open: false, type: "" });
                        }}
                    />
                )}
            </TableCell>
        </TableRow>
    );
}
