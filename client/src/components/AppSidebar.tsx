"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Grid2X2, Heart, Home, Mail, Settings, type LucideIcon } from "lucide-react";

import Logo from "./Logo";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from "./ui/sidebar";
import type { userResponseType } from "@/utils/types";

type NavLink = { icon: LucideIcon; label: string; href: string };

const managerLinks: NavLink[] = [
    { icon: Grid2X2, label: "Dashboard", href: "/managers/dashboard" },
    { icon: Home, label: "Properties", href: "/managers/properties" },
    { icon: FileText, label: "Applications", href: "/managers/applications" },
    { icon: Mail, label: "Messages", href: "/managers/messages" },
];

const tenantLinks: NavLink[] = [
    { icon: Heart, label: "Favorites", href: "/tenants/favorites" },
    { icon: FileText, label: "Applications", href: "/tenants/applications" },
    { icon: Home, label: "Residences", href: "/tenants/residences" },
    { icon: Mail, label: "Messages", href: "/tenants/messages" },
];

const AppSidebar = ({ user }: { user?: userResponseType }) => {
    const pathname = usePathname();
    const { setOpenMobile } = useSidebar();

    const isManager = user?.role?.toLowerCase() === "manager";
    const groups = [
        { label: "Menu", links: isManager ? managerLinks : tenantLinks },
        {
            label: "General",
            links: [{ icon: Settings, label: "Settings", href: isManager ? "/managers/settings" : "/tenants/settings" }],
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="h-16 justify-center px-4 text-white group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
                <Logo className="group-data-[collapsible=icon]:hidden" />
                <span aria-hidden className="hidden text-2xl font-semibold text-secondary-800 group-data-[collapsible=icon]:block">O</span>
            </SidebarHeader>

            <SidebarContent>
                {groups.map((group) => (
                    <SidebarGroup key={group.label} className="group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center">
                        <SidebarGroupLabel className="text-primary-400">{group.label}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1.5 group-data-[collapsible=icon]:items-center">
                                {group.links.map((link) => (
                                    <SidebarMenuItem key={link.href}>
                                        <SidebarMenuButton
                                            asChild
                                            tooltip={link.label}
                                            isActive={pathname === link.href || pathname.startsWith(`${link.href}/`)}
                                            className="h-11 gap-3 rounded-xl px-3 font-semibold data-[active=true]:bg-sidebar-primary data-[active=true]:font-bold data-[active=true]:text-sidebar-primary-foreground"
                                        >
                                            <Link href={link.href} scroll={false} onClick={() => setOpenMobile(false)}>
                                                <link.icon />
                                                <span>{link.label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            {user && (
                <SidebarFooter className="group-data-[collapsible=icon]:hidden">
                    <div className="rounded-xl bg-white/5 p-3">
                        <p className="truncate text-sm font-bold text-white">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-primary-400">{isManager ? "Agent / Owner" : "Tenant"}</p>
                    </div>
                </SidebarFooter>
            )}
            <SidebarRail />
        </Sidebar>
    );
};

export default AppSidebar;
