import Link from "next/link";

export function PropertyNotFound({ backTo }: { backTo: string }) {
    return (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
            <div className="text-lg font-semibold text-primary-700">Property not found</div>
            <Link href={backTo} className="text-sm text-secondary-800 underline">Go back</Link>
        </div>
    );
}
