import React from 'react'

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Loader2 } from 'lucide-react'


export default function CustomLoader({ children }: { children: React.ReactNode }) {
    return (

        <div className='fixed z-10  inset-0  opacity-50 top-0 left-0 w-full h-full bg-black flex  justify-center items-center text-white'>
            <div>
                <div className='w-full'> <Loader2 size={30} className="transform animate-spin mx-auto" /></div>
                {children}
            </div>

        </div>


    )
}
