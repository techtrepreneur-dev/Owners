"use client"
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import useEditApplication from '@/hooks/applications/useEditApplication'
import type { applicationResponseType } from '@/utils/types'
import { applicationSchema, type ApplicationFormValues } from '@/validations/application-validation'

const editSchema = applicationSchema.pick({ name: true, email: true, phoneNumber: true })
type EditFormValues = Pick<ApplicationFormValues, "name" | "email" | "phoneNumber">

export default function EditForm({ application }: { application: applicationResponseType }) {

    const router = useRouter();
    const { mutate: editApplication, isPending } = useEditApplication()

    const { register, handleSubmit, formState: { errors } } = useForm<EditFormValues>({
        resolver: zodResolver(editSchema),
        defaultValues: { name: application.name, email: application.email, phoneNumber: application.phoneNumber },
    })

    const onSubmit = (values: EditFormValues) => {
        editApplication({ id: application.id, ...values }, {
            onSuccess: (data) => { if (data.success) router.push(`/tenants/applications`) },
        })
    }

    return (
        <div className=" py-6 px-3 md:px-6">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="w-full md:w-6/12 mx-auto shadow-lg rounded-lg px-5 py-7">
                {/* Basic Information */}
                <div>
                    <div className="space-y-4">
                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Name</label>
                            <Input {...register("name")} placeholder="eg..Mike David" className="border-0 shadow text-sm  focus:border-2 focus:border-secondary-800" />
                            {errors.name && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.name.message}</p>}
                        </div>

                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Email</label>
                            <Input {...register("email")} placeholder="e.g mike@gmail.com" className="border-0 shadow text-sm  focus:border-2 focus:border-secondary-800" />
                            {errors.email && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Phone</label>
                            <Input {...register("phoneNumber")} placeholder="e.g 090846.." className="border-0 shadow text-sm  focus:border-2 focus:border-secondary-800" />
                            {errors.phoneNumber && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.phoneNumber.message}</p>}
                        </div>
                        <div className="mt-5">
                            <button type="submit" disabled={isPending} className="flex gap-1 items-center px-2 py-1 bg-primary-600 text-primary-50 text-sm rounded cursor-pointer">Save {isPending && <Loader2 size={14} className="animate-spin" />}</button>
                        </div>
                    </div>
                </div>
            </form >
        </div>
    )
}
