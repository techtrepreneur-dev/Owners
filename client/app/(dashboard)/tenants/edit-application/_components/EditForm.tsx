"use client"
import { Input } from '@/components/ui/input'
import { editApplication } from '@/lib/actions/application'
import { useRouter } from 'next/navigation'
import React, { useActionState, useEffect } from 'react'
import { toast } from 'sonner'

export default function EditForm({ application }) {

    const [state, action, isPending] = useActionState(editApplication, null)
    const router = useRouter();

    useEffect(() => {
        if (state?.success) {
            toast.success(`Application updated`)
            router.push(`/tenants/applications`)
        }
    }, [state])


    return (
        <div className=" py-6 px-3 md:px-6">
            <form
                action={action}
                className="w-full md:w-6/12 mx-auto shadow-lg rounded-lg px-5 py-7">
                {/* Basic Information */}
                <div>
                    <div className="space-y-4">
                        <Input name='id' type="hidden" value={application.id} />
                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Name</label>
                            <Input name='name' placeholder="eg..Mike David" defaultValue={application.name} className="border-0 shadow text-sm  focus:border-2 focus:border-secondary-800" />
                            {state?.fieldErrors?.name && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state.fieldErrors.name}</p>}
                        </div>

                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Email</label>
                            <Input name='email' placeholder="e.g mike@gmail.com" defaultValue={application.email} className="border-0 shadow text-sm  focus:border-2 focus:border-secondary-800" />
                            {state?.fieldErrors?.email && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state.fieldErrors.email}</p>}
                        </div>

                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Phone</label>
                            <Input name='phone' placeholder="e.g 090846.." defaultValue={application.phoneNumber} className="border-0 shadow text-sm  focus:border-2 focus:border-secondary-800" />
                            {state?.fieldErrors?.phoneNumber && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state.fieldErrors.phoneNumber}</p>}
                        </div>
                        <div className="mt-5">
                            <button className="px-2 py-1 bg-primary-600 text-primary-50 text-sm rounded cursor-pointer">Save</button>
                        </div>
                    </div>
                </div>
            </form >
        </div>
    )
}
