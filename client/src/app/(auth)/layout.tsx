import { GuestOnly } from "@/components/auth-guard";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return <GuestOnly>{children}</GuestOnly>;
}
