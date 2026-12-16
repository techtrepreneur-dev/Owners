"use client";

import AppSidebar from "@/components/AppSidebar";
import DashboardTopbar from "@/components/DashboardTopbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import useMe from "@/hooks/auth/useMe";

// Dark sidebar + light rounded page around the signed-in pages (inside AuthGuard, so the user is there).
export function DashboardShell({ children }: { children: React.ReactNode }) {
    const { data: me } = useMe();

    return (
        <SidebarProvider>
            <AppSidebar user={me?.data} />
            <SidebarInset className="min-w-0 bg-primary-100 md:peer-data-[variant=inset]:rounded-2xl">
                <DashboardTopbar user={me?.data} />
                <div className="w-full grow px-4 pt-2 pb-10 md:px-7">{children}</div>
            </SidebarInset>
        </SidebarProvider>
    );
}
