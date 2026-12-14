import { XCircle } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
    searchParams: Promise<{ message?: string }>;
}

export default async function page({ searchParams }: PageProps) {
    const { message } = await searchParams;

    return (
        <div>
            <div className="max-w-sm w-full mx-auto mt-30 sand-400 text-center p-6 border border-primary-200 rounded-xl shadow-lg">
                <XCircle className="mx-auto text-red-400 mb-2 " size={40} />
                <h1 className="text-xl text-emerald-600 sand-500">Application Unsuccessful!</h1>
                {message && <p className="text-gray-600 mt-2 text-xs font-bold">{message}</p>}
                <p className="text-gray-600 mt-2">Please try again</p>
            </div>
            <div className='flex gap-3 justify-center mt-5'>
                <Link href="/search" className='flex gap-1 items-center border border-primary-200 px-3 py-1 rounded text-primary-600'>Back to search</Link>
            </div>
        </div>
    );
}
