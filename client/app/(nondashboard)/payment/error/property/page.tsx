import CopyButton from '@/components/CopyButton';
import { XCircle } from 'lucide-react';
import Link from 'next/link';
import React from 'react'

interface PageProps {
    searchParams: Promise<{ message: string, ref?: string, pId?: string }>;
}
export default async function SuccessPage({ searchParams }: PageProps) {
    const { message, pId, ref } = await searchParams;

    return (
        <div>
            <div className="max-w-sm w-full mx-auto mt-30 sand-400 text-center p-6 border border-primary-200 rounded-xl shadow-lg">
                <XCircle className="mx-auto text-red-400 mb-2 " size={40} />
                <h1 className="text-xl text-emerald-600 sand-500">Upload not completed!</h1>
                <p className="text-gray-600 mt-2 text-xs font-bold">{message}</p>
                <p className="text-gray-600 mt-2 text-sm">Property is in pending state</p>
                {(ref && pId) &&
                    <div className='mt-5 text-left'>
                        <div className='text-[11px]'>Copy reference and Property ID for future complains or take screenhot of this page</div>
                        <div className="mt-3">
                            <div className="flex justify-between items-center text-sm"><span className='font-semibold'>Reference: </span> <div className='flex items-center gap-3'>{ref} <CopyButton textToCopy={ref} /></div></div>
                            <div className="flex justify-between items-center text-sm mt-2"><span className='font-semibold'>Property ID: </span> <div className='flex items-center gap-3'>{pId} <CopyButton textToCopy={pId} /></div></div>
                        </div>
                    </div>
                }

            </div>
            <div className='flex gap-3 justify-center mt-5'>
                <Link href={`${process.env.NEXT_PUBLIC_APP__URL}/managers/properties`} className='flex gap-1 items-center border border-primary-200 px-3 py-1 rounded text-primary-600'>Try again</Link>
            </div>
        </div>

    );
}
