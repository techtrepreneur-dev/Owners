import React from 'react'

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import { InfoIcon } from 'lucide-react'


export default function InfoBox({ title, paragraph1, paragraph2 }: { title: string, paragraph1: string, paragraph2?: string }) {
    return (
        <HoverCard openDelay={10} closeDelay={100}>
            <HoverCardTrigger asChild className="mb-1">
                <InfoIcon size={16} className="text-primary-600 rounded-full cursor-pointer " />
            </HoverCardTrigger>
            <HoverCardContent className="flex w-64 flex-col gap-0.5 bg-white p-2.5 border-primary-300">
                <span className="font-semibold inline text-primary-700  text-xs rounded mb-0.5">{title}</span>
                <div className="text-xs">{paragraph1}</div>
                {paragraph2 != "" && <div className="text-xs mt-0.5">{paragraph2}</div>}
            </HoverCardContent>
        </HoverCard>
    )
}
