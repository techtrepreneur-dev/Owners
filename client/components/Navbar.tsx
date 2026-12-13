<<<<<<< HEAD
"use client";
import { NAVBAR_HEIGHT } from "@/lib/constants";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, } from "react";
import { Button } from "./ui/button";

import { usePathname, useRouter } from "next/navigation";

import { Bell, Info, MessageCircle, Plus, Search, User2Icon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { SidebarTrigger } from "./ui/sidebar";
import { useAppDispatch, useAppSelector } from "@/state/store";
import { initialState, setAuthUser, toggleInfo } from "@/state/globalSlice";
import { Switch } from "./ui/switch";
import { toast } from "sonner";

const Navbar = ({ authUser }) => {
  const router = useRouter();
  const pathname = usePathname();

  const dispatch = useAppDispatch()
  const isToggleInfo = useAppSelector((state) => state.global.toggleInfo);

  const isDashboardPage =
    pathname.includes("/managers") || pathname.includes("/tenants");

  const handleSignOut = async () => {
    // await signOut();
    window.location.href = "/";
  };

  useEffect(() => {
    if (authUser) {
      dispatch(setAuthUser(authUser))
    } else {
      dispatch(setAuthUser(initialState.authUser))
    }
  }, [authUser, dispatch])

  useEffect(() => {
    toast.success(`Info guide ${isToggleInfo ? "On" : "off"} `)
  }, [isToggleInfo])

  return (
    <div
      className="fixed top-0 left-0 w-full z-50 shadow-xl"
      style={{ height: `${NAVBAR_HEIGHT}px` }}
    >
      <div className="flex justify-between items-center w-full py-3 px-8 bg-primary-700 text-white">
        <div className="flex items-center gap-4 md:gap-6">
          {isDashboardPage && (
            <div className="md:hidden">
              <SidebarTrigger />
            </div>
          )}
          <div className="">
            <a href="/landing" className="font-semibold tracking-wide block"> <span className="text-3xl">O</span><span className="text-2xl">w</span><span className="text-xl">n</span><span className="text-sm text-secondary-800">ers</span> </a>
          </div>
          {isDashboardPage && authUser && (
            <Button
              variant="secondary"
              className="md:ml-4 bg-primary-50 text-primary-700 hover:bg-secondary-500 hover:text-primary-50"
              onClick={() =>
                router.push(
                  authUser?.role?.toLowerCase() === "manager"
                    ? "/managers/newproperty"
                    : "/search"
                )
              }
            >
              {authUser?.role?.toLowerCase() === "manager" ? (
                <>
                  <Plus className="h-4 w-4" />
                  <span className="hidden md:block ml-2">Add New Property</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span className="hidden md:block ml-2">
                    Search Properties
                  </span>
                </>
              )}
            </Button>
          )}
        </div>
        {!isDashboardPage && (
          <p className="text-primary-200 hidden md:block">
            Discover your perfect rental apartment with our advanced search
          </p>
        )}
        <div className="flex items-center gap-5">
          {authUser ? (
            <>
              <div className="relative hidden md:block">
                <MessageCircle className="w-6 h-6 cursor-pointer text-primary-200 hover:text-primary-400" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-secondary-700 rounded-full"></span>
              </div>
              <div className="relative hidden md:block">
                <Bell className="w-6 h-6 cursor-pointer text-primary-200 hover:text-primary-400" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-secondary-700 rounded-full"></span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center cursor-pointer gap-2 focus:outline-none">
                  <Avatar>
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-primary-600 border-2 border-secondary-800">
                      <Image src="/profile.png" alt="" width={1000} height={1000} className="w-10" />
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white border border-primary-200 text-primary-700">
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-primary-700! hover:text-primary-100! font-bold"
                    onClick={() =>
                      router.push(
                        authUser?.role?.toLowerCase() === "manager"
                          ? "/managers/properties"
                          : "/tenants/favorites",
                        { scroll: false }
                      )
                    }
                  >
                    Go to Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-primary-200" />
                  <DropdownMenuItem
                    className="flex justify-between items-center cursor-pointer hover:bg-primary-700! hover:text-primary-100!"
                    onClick={() => dispatch(toggleInfo())
                    }
                  >
                    <span className="flex gap-1 items-center"><Info /> Info </span>

                    <Switch
                      checked={isToggleInfo}
                      // onCheckedChange={() => dispatch(toggleInfo())}
                      className="cursor-pointer bg-primary-300 data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800" />

                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-primary-700! hover:text-primary-100!"
                    onClick={() =>
                      router.push(
                        `/${authUser?.role.toLowerCase()}s/settings`,
                        { scroll: false }
                      )
                    }
                  >
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-primary-700! hover:text-primary-100!"
                    onClick={handleSignOut}
                  >
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/signin">
                <Button
                  variant="outline"
                  className="text-white border-white bg-transparent hover:bg-white hover:text-primary-700 rounded-lg"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  variant="secondary"
                  className="text-white bg-secondary-600 hover:bg-white hover:text-primary-700 rounded-lg"
                >
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div >
  );
};

=======
"use client";
import { NAVBAR_HEIGHT } from "@/lib/constants";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect } from "react";
import { Button } from "./ui/button";

import { usePathname, useRouter } from "next/navigation";

import { Bell, MessageCircle, Plus, Search, User2Icon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { SidebarTrigger } from "./ui/sidebar";
import { useAppDispatch } from "@/state/store";
import { initialState, setAuthUser } from "@/state/globalSlice";

const Navbar = ({ authUser }) => {
  const router = useRouter();
  const pathname = usePathname();

  const dispatch = useAppDispatch()

  const isDashboardPage =
    pathname.includes("/managers") || pathname.includes("/tenants");

  const handleSignOut = async () => {
    // await signOut();
    window.location.href = "/";
  };

  useEffect(() => {
    if (authUser) {
      dispatch(setAuthUser(authUser))
    } else {
      dispatch(setAuthUser(initialState.authUser))
    }
  }, [authUser, dispatch])

  return (
    <div
      className="fixed top-0 left-0 w-full z-50 shadow-xl"
      style={{ height: `${NAVBAR_HEIGHT}px` }}
    >
      <div className="flex justify-between items-center w-full py-3 px-8 bg-primary-700 text-white">
        <div className="flex items-center gap-4 md:gap-6">
          {isDashboardPage && (
            <div className="md:hidden">
              <SidebarTrigger />
            </div>
          )}
          <div className="">
            <a href="/landing" className="font-semibold tracking-wide block"> <span className="text-3xl">O</span><span className="text-2xl">w</span><span className="text-xl">n</span><span className="text-sm text-secondary-800">ers</span> </a>
          </div>
          {isDashboardPage && authUser && (
            <Button
              variant="secondary"
              className="md:ml-4 bg-primary-50 text-primary-700 hover:bg-secondary-500 hover:text-primary-50"
              onClick={() =>
                router.push(
                  authUser?.role?.toLowerCase() === "manager"
                    ? "/managers/newproperty"
                    : "/search"
                )
              }
            >
              {authUser?.role?.toLowerCase() === "manager" ? (
                <>
                  <Plus className="h-4 w-4" />
                  <span className="hidden md:block ml-2">Add New Property</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span className="hidden md:block ml-2">
                    Search Properties
                  </span>
                </>
              )}
            </Button>
          )}
        </div>
        {!isDashboardPage && (
          <p className="text-primary-200 hidden md:block">
            Discover your perfect rental apartment with our advanced search
          </p>
        )}
        <div className="flex items-center gap-5">
          {authUser ? (
            <>
              <div className="relative hidden md:block">
                <MessageCircle className="w-6 h-6 cursor-pointer text-primary-200 hover:text-primary-400" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-secondary-700 rounded-full"></span>
              </div>
              <div className="relative hidden md:block">
                <Bell className="w-6 h-6 cursor-pointer text-primary-200 hover:text-primary-400" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-secondary-700 rounded-full"></span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center cursor-pointer gap-2 focus:outline-none">
                  <Avatar>
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-primary-600 border-2 border-secondary-800">
                      <Image src="/profile.png" alt="" width={1000} height={1000} className="w-10" />
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-primary-200 hidden md:block">
                    {authUser?.firstName}
                  </p>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white border border-primary-200 text-primary-700">
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-primary-700! hover:text-primary-100! font-bold"
                    onClick={() =>
                      router.push(
                        authUser?.role?.toLowerCase() === "manager"
                          ? "/managers/properties"
                          : "/tenants/favorites",
                        { scroll: false }
                      )
                    }
                  >
                    Go to Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-primary-200" />
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-primary-700! hover:text-primary-100!"
                    onClick={() =>
                      router.push(
                        `/${authUser?.role.toLowerCase()}s/settings`,
                        { scroll: false }
                      )
                    }
                  >
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer hover:bg-primary-700! hover:text-primary-100!"
                    onClick={handleSignOut}
                  >
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link href="/signin">
                <Button
                  variant="outline"
                  className="text-white border-white bg-transparent hover:bg-white hover:text-primary-700 rounded-lg"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  variant="secondary"
                  className="text-white bg-secondary-600 hover:bg-white hover:text-primary-700 rounded-lg"
                >
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default Navbar;