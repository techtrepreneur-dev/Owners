"use client";

import { useRouter } from "next/navigation";
import { Info, LayoutDashboard, LogOut, Settings } from "lucide-react";
import toast from "react-hot-toast";

import { Avatar, AvatarFallback } from "./ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Switch } from "./ui/switch";
import useLogout from "@/hooks/auth/useLogout";
import { useInfoGuideStore } from "@/store/ui/useInfoGuideStore";
import type { userResponseType } from "@/utils/types";
import Image from "next/image";

const getInitials = (user: userResponseType) => `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();

/** The avatar menu in both top bars: dashboard, info switch, settings, sign out. */
export default function UserMenu({ user }: { user: userResponseType }) {
    const router = useRouter();
    const { mutate: logout } = useLogout();
    const isToggleInfo = useInfoGuideStore((s) => s.isInfoOn);
    const toggleInfo = useInfoGuideStore((s) => s.toggleInfo);

    const handleToggleInfo = () => {
        toggleInfo();
        toast.success(`Info guide ${isToggleInfo ? "off" : "On"} `);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger aria-label="Account menu" className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-secondary-800 focus-visible:ring-offset-2">
                <Avatar className="size-9">
                    <AvatarFallback className="bg-secondary-800 text-sm font-bold text-primary-800"><Image src="/profile.png" width={1000} height={1000} className="w-8" alt="" /></AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10} className="w-60 rounded-xl p-1.5">
                <DropdownMenuLabel>
                    <p className="truncate font-bold">{user.firstName} {user.lastName}</p>
                    <p className="truncate text-xs font-medium text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="cursor-pointer rounded-lg py-2"
                    onClick={() =>
                        router.push(user.role?.toLowerCase() === "manager" ? "/managers/properties" : "/tenants/favorites", { scroll: false })
                    }
                >
                    <LayoutDashboard /> Go to Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer justify-between rounded-lg py-2" onClick={handleToggleInfo}>
                    <span className="flex items-center gap-2"><Info /> Info</span>
                    <Switch
                        checked={isToggleInfo}
                        className="cursor-pointer data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800"
                    />
                </DropdownMenuItem>
                <DropdownMenuItem
                    className="cursor-pointer rounded-lg py-2"
                    onClick={() => router.push(`/${user.role.toLowerCase()}s/settings`, { scroll: false })}
                >
                    <Settings /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer rounded-lg py-2" onClick={() => logout()}>
                    <LogOut /> Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
