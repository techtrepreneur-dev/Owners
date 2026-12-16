"use client"
import { useState } from 'react'
import { Loader2 } from 'lucide-react'

import { ConfirmActionDialog } from '@/components/ConfirmActionDialog'
import InfoCard from '@/components/InfoCard'
import useApproveApplication from '@/hooks/applications/useApproveApplication'
import useCancelApplication from '@/hooks/applications/useCancelApplication'
import { dateFormater } from '@/lib/utils'
import type { applicationResponseType } from '@/utils/types'

export default function Application({ application }: { application: applicationResponseType }) {
    const { mutate: approveApplication, isPending } = useApproveApplication()
    // a manager "cancelling" an application declines it
    const { mutate: cancelApplication, isPending: isCanclePending } = useCancelApplication()

    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" })

    const dateTime = dateFormater(application.createdAt)

    const cancleApp = () => {
        cancelApplication(application.id)
        setDialogOpen({ open: false, type: "" })
    }

    return (
        <div className="p-3 shadow-lg mb-2 border bg-primary-700 text-primary-100 rounded-lg border-primary-100">
            <div className="text-sm sand-600">{application.name}</div>

            <div className="flex justify-between items-end">

                <div className="flex gap-2 items-center mt-2">
                    {(application.status !== "Approved" && application.status !== "Closed") && (
                        <button
                            onClick={() => approveApplication(application.id)}
                            className={`px-1.5 py-0.5 cursor-pointer border-2 border-green-400 flex gap-1 applications-center text-green-400 rounded text-[10px]`}
                        >
                            Accept {isPending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                        </button>
                    )}

                    {application.status === "Approved" && (
                        <>
                            <div className='text-[10px] text-green-400 cursor-pointer'>
                                <InfoCard title='Application Approved' paragraph1='Check applications page to see tenant contact and more actions'><div>Accepted</div></InfoCard>
                            </div>
                        </>
                    )}

                    {application.status !== "Closed" && (
                        <>
                            <div>
                                <button
                                    onClick={() => setDialogOpen({ open: true, type: "decline" })}
                                    className={`px-1.5 py-0.5 border-2 border-red-400 text-red-400 flex gap-1 cursor-pointer applications-center rounded text-[10px]`}>
                                    Decline {isCanclePending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                </button>
                                {(dialogOpen.open && dialogOpen.type === "decline") && <ConfirmActionDialog
                                    state={{ open: dialogOpen.open, action: setDialogOpen }}
                                    text={{ header: "Decline Application", description: "Declining application will remove it from your list permanently." }}
                                    action={cancleApp} />}
                            </div>
                        </>)
                    }
                </div>

                <div className='text-primary-400 sand-700 text-[9px]'>{dateTime}</div>
            </div>
        </div>
    )
}
