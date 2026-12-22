import { cn } from "@/lib/utils";

/** The "Owners" wordmark. It takes the text colour around it; "ers" is always gold. */
export default function Logo({ className, href = "/landing" }: { className?: string; href?: string }) {
    return (
        <a href={href} aria-label="Owners home" className={cn("inline-block font-semibold tracking-wide leading-none", className)}>
            <span className="text-3xl">O</span>
            <span className="text-2xl">w</span>
            <span className="text-xl">n</span>
            <span className="text-sm text-secondary-800">ers</span>
        </a>
    );
}
