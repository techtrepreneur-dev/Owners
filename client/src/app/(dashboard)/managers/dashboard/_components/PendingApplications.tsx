'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

import useApproveApplication from '@/hooks/applications/useApproveApplication';
import useCancelApplication from '@/hooks/applications/useCancelApplication';
import { dateFormater } from '@/lib/utils';
import type { applicationDetailResponseType } from '@/utils/types';

type DateFilter = 'today' | 'yesterday' | 'this_week' | 'older';

type PendingApplication = applicationDetailResponseType & { day: DateFilter };

const PendingApplications = ({ applications }: { applications: PendingApplication[] }) => {
    const { mutate: approveApplication, isPending: isApproving, variables: approvingId } = useApproveApplication();
    // a manager "cancelling" an application declines it
    const { mutate: cancelApplication, isPending: isDeclining, variables: decliningId } = useCancelApplication();

    const [dateFilter, setDateFilter] = useState<DateFilter>('today');

    // Filter activities based on date filter
    const filteredApplication = applications.filter(app => {
        if (dateFilter === 'today') return app.day === 'today';
        if (dateFilter === 'yesterday') return app.day === 'yesterday';
        if (dateFilter === 'this_week') return app.day === 'this_week';
        return true; // 'older'  shows all
    }).slice(0, 6);

    return (
        <div className="bg-primary-50 rounded-lg shadow-sm border border-gray-100">
            <div className="p-5 border-b border-gray-100">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-medium text-gray-800">Pending Applications</h2>
                    <p className="text-xs bg-blue-400 rounded px-1.5 py-0.5 text-primary-50 font-medium">{applications.filter((app) => app.day === 'today').length} new</p>
                </div>

                <div className="flex space-x-2 mt-4">
                    <button
                        type="button"
                        className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${dateFilter === 'today'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-white text-gray-700 border border-gray-200'
                            }`}
                        onClick={() => setDateFilter('today')}
                    >
                        Today
                    </button>
                    <button
                        type="button"
                        className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${dateFilter === 'yesterday'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-white text-gray-700 border border-gray-200'
                            }`}
                        onClick={() => setDateFilter('yesterday')}
                    >
                        Yesterday
                    </button>
                    <button
                        type="button"
                        className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer  ${dateFilter === 'this_week'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-white text-gray-700 border border-gray-200'
                            }`}
                        onClick={() => setDateFilter('this_week')}
                    >
                        This week
                    </button>
                    <button
                        type="button"
                        className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer  ${dateFilter === 'older'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-white text-gray-700 border border-gray-200'
                            }`}
                        onClick={() => setDateFilter('older')}
                    >
                        Older
                    </button>
                </div>
            </div>

            <div className="divide-y divide-gray-100">
                {filteredApplication.map((app, index) => (
                    <div key={app.id} className="p-4">
                        <div className="flex space-x-3">
                            <div className='text-[10px] border-2 border-primary-400 text-primary-500 w-5 h-5 flex items-center justify-center rounded-full'>
                                {index + 1}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-sm font-medium text-gray-800">{app.name}</h3>
                                </div>
                                {/* action buttons */}
                                <div className='flex justify-between items-center mt-2'>
                                    <div className='flex gap-2'>
                                        <button
                                            type="button"
                                            disabled={isApproving}
                                            onClick={() => approveApplication(app.id)}
                                            className='flex gap-1 items-center px-2.5 py-1 text-xs font-medium rounded-md 
                                            bg-secondary-800 text-primary-50 border border-gray-200 cursor-pointer '
                                        >
                                            Accept {isApproving && approvingId === app.id && <Loader2 className="animate-spin" size={12} />}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={isDeclining}
                                            onClick={() => cancelApplication(app.id)}
                                            className='flex gap-1 items-center px-2.5 py-1 text-xs font-medium rounded-md 
                                            text-red-400 border border-red-300 cursor-pointer'
                                        >
                                            Decline {isDeclining && decliningId === app.id && <Loader2 className="animate-spin" size={12} />}
                                        </button>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 font-medium">{dateFormater(app.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className='text-center my-3'>
                <Link href="/managers/applications" className='font-medium text-[12px] text-blue-500 border border-blue-500 hover:text-primary-50 hover:bg-blue-500 transition-all  px-2 py-1.5 rounded-md'>See All</Link>
            </div>
        </div>
    );
};

export default PendingApplications;