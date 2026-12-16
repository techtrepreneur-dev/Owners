'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

import useApproveApplication from '@/hooks/applications/useApproveApplication';
import useCancelApplication from '@/hooks/applications/useCancelApplication';
import { cn, dateFormater } from '@/lib/utils';
import type { applicationDetailResponseType } from '@/utils/types';

type DateFilter = 'today' | 'yesterday' | 'this_week' | 'older';

type PendingApplication = applicationDetailResponseType & { day: DateFilter };

const dateFilters: { value: DateFilter; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'this_week', label: 'This week' },
    { value: 'older', label: 'Older' },
];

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
        <section className="flex flex-col rounded-2xl bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Pending applications</h2>
                <p className="rounded-full bg-secondary-800 px-2.5 py-0.5 text-xs font-bold text-primary-800">{applications.filter((app) => app.day === 'today').length} new</p>
            </div>

            <div className="mt-4 flex rounded-full bg-primary-100 p-1">
                {dateFilters.map(({ value, label }) => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={dateFilter === value}
                        onClick={() => setDateFilter(value)}
                        className={cn('flex-1 rounded-full px-1 py-1.5 text-xs font-bold whitespace-nowrap transition-colors', dateFilter === value ? 'bg-primary-700 text-white' : 'text-muted-foreground hover:text-primary-700')}
                    >
                        {label}
                    </button>
                ))}
            </div>

            <ul className="my-2 max-h-64 grow divide-y overflow-y-auto">
                {filteredApplication.length === 0 && (
                    <li className="py-12 text-center text-sm text-muted-foreground">Nothing waiting here</li>
                )}
                {filteredApplication.map((app) => (
                    <li key={app.id} className="py-3.5">
                        <div className="flex items-baseline justify-between gap-3">
                            <h3 className="truncate text-sm font-bold">{app.name}</h3>
                            <p className="shrink-0 text-xs text-muted-foreground">{dateFormater(app.createdAt)}</p>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{app.property.name}</p>
                        {/* action buttons */}
                        <div className='mt-2.5 flex gap-2'>
                            <button
                                type="button"
                                disabled={isApproving}
                                onClick={() => approveApplication(app.id)}
                                className='flex items-center gap-1 rounded-full bg-secondary-800 px-3.5 py-1.5 text-xs font-bold text-primary-800 transition-colors hover:bg-secondary-600 disabled:opacity-60'
                            >
                                Accept {isApproving && approvingId === app.id && <Loader2 className="animate-spin" size={12} />}
                            </button>
                            <button
                                type="button"
                                disabled={isDeclining}
                                onClick={() => cancelApplication(app.id)}
                                className='flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:border-red-200 hover:bg-red-50 disabled:opacity-60'
                            >
                                Decline {isDeclining && decliningId === app.id && <Loader2 className="animate-spin" size={12} />}
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            <Link href="/managers/applications" className='mt-auto rounded-full bg-primary-700 py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-primary-800'>See all applications</Link>
        </section>
    );
};

export default PendingApplications;
