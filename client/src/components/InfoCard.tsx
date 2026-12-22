import React from 'react'

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"


export default function InfoCard({ title, paragraph1, paragraph2, paragraph3, paragraph4, width = '64', children }: { children: React.ReactNode, title?: string, paragraph1: string, paragraph2?: string, paragraph3?: string, paragraph4?: string, width?: string }) {
    return (
        <HoverCard openDelay={10} closeDelay={100}>
            <HoverCardTrigger asChild className="mb-1">
                {children}
            </HoverCardTrigger>
            <HoverCardContent className={`flex w-${width} flex-col gap-0.5 bg-white p-2.5 border-primary-300`}>
                {title !== "" && <span className="font-semibold inline text-primary-700  text-xs rounded mb-0.5">{title}</span>}
                <div className="text-xs">{paragraph1}</div>
                {paragraph2 != "" && <div className="text-xs mt-0.5">{paragraph2}</div>}
                {paragraph3 != "" && <div className="text-xs mt-0.5">{paragraph3}</div>}
                {paragraph4 != "" && <div className="text-xs mt-0.5">{paragraph4}</div>}
            </HoverCardContent>
        </HoverCard>
    )
}
