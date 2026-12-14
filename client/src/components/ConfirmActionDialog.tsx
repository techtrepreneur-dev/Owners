'use client'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

type DialogState = { open: boolean; type: string }

type ConfirmActionDialogProps = {
    state: { open: boolean; action: (state: DialogState) => void };
    text: { header: string; description: string };
    action: () => void;
}

export function ConfirmActionDialog({ state, text, action }: ConfirmActionDialogProps) {

    return (
        <Dialog open={state.open} onOpenChange={(open) => state.action({ open, type: "" })}>
            <DialogContent className="sm:max-w-sm border-primary-600 sand-500">
                <DialogHeader>
                    <DialogTitle>{text.header}</DialogTitle>
                    <DialogDescription>
                        {text.description}
                        <span className="font-semibold text-center mt-3 block">Are you sure?</span>
                    </DialogDescription>
                </DialogHeader>

                <div className="flex gap-4 justify-center! items-center">
                    <button
                        onClick={() => action()}
                        className="px-3 py-1.5 border-2 border-primary-300 rounded text-xs cursor-pointer">Yes</button>
                    <button
                        onClick={() => state.action({ open: false, type: "" })}
                        className="px-3 py-1.5 border-2 border-primary-300 rounded text-xs cursor-pointer">No</button> </div>
            </DialogContent>
        </Dialog>
    )
}
