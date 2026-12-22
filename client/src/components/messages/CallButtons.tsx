"use client";

import { Phone, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type CallButtonsProps = {
  onVoiceCall: () => void;
  onVideoCall: () => void;
  voiceActive?: boolean;
  videoActive?: boolean;
};

export default function CallButtons({
  onVoiceCall,
  onVideoCall,
  voiceActive = false,
  videoActive = false,
}: CallButtonsProps) {
  return (
    <div className="flex items-center gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={voiceActive ? "destructive" : "outline"}
            size="icon-sm"
            onClick={onVoiceCall}
            className={cn(
              "rounded-full border-primary-200",
              !voiceActive && "hover:bg-primary-100",
            )}
            aria-label={voiceActive ? "End voice call" : "Start voice call"}
          >
            <Phone className="size-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Voice call (coming soon)</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={videoActive ? "destructive" : "outline"}
            size="icon-sm"
            onClick={onVideoCall}
            className={cn(
              "rounded-full border-primary-200",
              !videoActive && "hover:bg-primary-100",
            )}
            aria-label={videoActive ? "End video call" : "Start video call"}
          >
            <Video className="size-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Video call (coming soon)</TooltipContent>
      </Tooltip>
    </div>
  );
}
