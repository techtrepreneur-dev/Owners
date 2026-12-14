"use client"
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import useCreatePayment from "@/hooks/payments/useCreatePayment";
import { applicationSchema, type ApplicationFormValues } from "@/validations/application-validation";

type ApplicationModalProps = {
    propertyId: number;
    open: boolean;
    closeModal: (open: boolean) => void;
};

// The application is sent with the application fee payment: the API creates it once Paystack confirms.
const ApplicationModal = ({ propertyId, open, closeModal }: ApplicationModalProps) => {

    const { mutate: createPayment, isPending } = useCreatePayment()
    const { register, handleSubmit, formState: { errors } } = useForm<ApplicationFormValues>({
        resolver: zodResolver(applicationSchema),
        defaultValues: { name: "", email: "", phoneNumber: "", message: "" },
    })

    const onSubmit = (values: ApplicationFormValues) => {
        createPayment({
            type: "application",
            propertyId,
            ...values,
            message: values.message?.trim() || undefined,
        })
    }

    return (
        <Dialog open={open} onOpenChange={() => closeModal(false)}>
            <DialogContent className="bg-white">
                <DialogHeader className="mb-4">
                    <DialogTitle>Submit Application for this Property</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div>
                        <label className='text-sm font-semibold mb-2 block'>Name</label>
                        <Input type="text" {...register("name")} className="border-0 shadow text-sm" placeholder="Enter your full name" />
                        {errors.name && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.name.message}</p>}
                    </div>

                    <div>
                        <label className='text-sm font-semibold mb-2 block'>Email</label>
                        <Input type="email" {...register("email")} className="border-0 shadow text-sm" placeholder="e.g email@gmail.com" />
                        {errors.email && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className='text-sm font-semibold mb-2 block'>Phone number</label>
                        <Input type="text" {...register("phoneNumber")} className="border-0 shadow text-sm" placeholder="e.g 09055.." />
                        {errors.phoneNumber && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.phoneNumber.message}</p>}
                    </div>

                    <div className="mb-2">
                        <label className='text-sm font-semibold mb-2 block'>Message</label>
                        <Textarea placeholder="Additional information ?" className="border-0 shadow text-sm" {...register("message")} />
                        {errors.message && <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{errors.message.message}</p>}
                    </div>
                    <Button type="submit" disabled={isPending} className="bg-primary-700 text-white w-full">
                        {isPending ? <Loader2 className="animate-spin" /> : "Submit application"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ApplicationModal;
