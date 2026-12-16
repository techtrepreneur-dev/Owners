"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import type { applicationDetailResponseType } from "@/utils/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const RANGES = [7, 30, 90] as const;

const HEIGHT = 240;
const PAD = { top: 12, right: 14, bottom: 28, left: 34 };

/** Applications per day for the last `days` days (UTC days, like getDayCategory), oldest first. */
export const countByDay = (applications: applicationDetailResponseType[], days: number) => {
    const now = new Date();
    const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - (days - 1) * DAY_MS;
    const points = Array.from({ length: days }, (_, index) => ({ date: new Date(start + index * DAY_MS), count: 0 }));

    for (const application of applications) {
        const index = Math.floor((new Date(application.applicationDate).getTime() - start) / DAY_MS);
        if (points[index]) points[index].count += 1;
    }
    return points;
};

const dayLabel = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export default function ApplicationsChart({ applications }: { applications: applicationDetailResponseType[] }) {
    const [days, setDays] = useState<(typeof RANGES)[number]>(30);
    const [hovered, setHovered] = useState<number | null>(null);
    const [width, setWidth] = useState(0);
    const boxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!boxRef.current) return;
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(boxRef.current);
        return () => observer.disconnect();
    }, []);

    const points = useMemo(() => countByDay(applications, days), [applications, days]);
    const total = points.reduce((sum, point) => sum + point.count, 0);

    // whole-number gridlines, at least 0-4
    const step = Math.max(1, Math.ceil(Math.max(...points.map((point) => point.count)) / 4));
    const top = step * 4;
    const plotWidth = Math.max(width - PAD.left - PAD.right, 0);
    const plotHeight = HEIGHT - PAD.top - PAD.bottom;
    const x = (index: number) => PAD.left + (index / (days - 1)) * plotWidth;
    const y = (count: number) => PAD.top + plotHeight - (count / top) * plotHeight;

    const line = points.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(point.count).toFixed(1)}`).join("");
    const area = `${line}L${x(days - 1)},${y(0)}L${x(0)},${y(0)}Z`;
    const tickCount = width < 420 ? 3 : 5;
    const ticks = Array.from({ length: tickCount }, (_, index) => Math.round((index / (tickCount - 1)) * (days - 1)));

    const handleMove = (event: React.PointerEvent<SVGSVGElement>) => {
        const left = event.clientX - event.currentTarget.getBoundingClientRect().left - PAD.left;
        setHovered(Math.min(days - 1, Math.max(0, Math.round((left / plotWidth) * (days - 1)))));
    };

    const active = hovered === null ? null : points[hovered];

    return (
        <section className="rounded-2xl bg-white p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold">Applications received</h2>
                    <p className="text-sm text-muted-foreground">{total} in the last {days} days, across all your properties</p>
                </div>
                <div role="group" aria-label="Time range" className="flex rounded-full bg-primary-100 p-1">
                    {RANGES.map((range) => (
                        <button
                            key={range}
                            type="button"
                            aria-pressed={days === range}
                            onClick={() => { setDays(range); setHovered(null); }}
                            className={cn("rounded-full px-3 py-1 text-xs font-bold transition-colors", days === range ? "bg-primary-700 text-white" : "text-muted-foreground hover:text-primary-700")}
                        >
                            {range}D
                        </button>
                    ))}
                </div>
            </div>

            <div ref={boxRef} className="relative" style={{ height: HEIGHT }}>
                {width > 0 && (
                    <svg
                        width={width}
                        height={HEIGHT}
                        role="img"
                        aria-label={`${total} applications in the last ${days} days`}
                        className="touch-pan-y"
                        onPointerMove={handleMove}
                        onPointerLeave={() => setHovered(null)}
                    >
                        <defs>
                            <linearGradient id="applications-fill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--secondary-800)" stopOpacity="0.55" />
                                <stop offset="100%" stopColor="var(--secondary-800)" stopOpacity="0.04" />
                            </linearGradient>
                        </defs>

                        {[0, 1, 2, 3, 4].map((index) => (
                            <g key={index}>
                                <line x1={PAD.left} x2={width - PAD.right} y1={y(index * step)} y2={y(index * step)} stroke="var(--primary-200)" />
                                <text x={PAD.left - 10} y={y(index * step) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{index * step}</text>
                            </g>
                        ))}
                        {ticks.map((tick, index) => (
                            <text key={tick} x={x(tick)} y={HEIGHT - 6} textAnchor={index === 0 ? "start" : index === tickCount - 1 ? "end" : "middle"} className="fill-muted-foreground text-[11px]">
                                {dayLabel(points[tick].date)}
                            </text>
                        ))}

                        <path d={area} fill="url(#applications-fill)" />
                        <path d={line} fill="none" stroke="var(--primary-700)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

                        {active && hovered !== null && (
                            <>
                                <line x1={x(hovered)} x2={x(hovered)} y1={PAD.top} y2={y(0)} stroke="var(--primary-500)" strokeDasharray="3 3" />
                                <circle cx={x(hovered)} cy={y(active.count)} r={5} fill="var(--primary-700)" stroke="#fff" strokeWidth={2} />
                            </>
                        )}
                    </svg>
                )}

                {active && hovered !== null && (
                    <div
                        className="pointer-events-none absolute top-2 rounded-xl bg-primary-800 px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg"
                        style={hovered > days / 2 ? { right: width - x(hovered) + 12 } : { left: x(hovered) + 12 }}
                    >
                        <p className="text-primary-300">{dayLabel(active.date)}</p>
                        <p className="mt-0.5 font-bold">{active.count} {active.count === 1 ? "application" : "applications"}</p>
                    </div>
                )}
            </div>

            {/* the same numbers for screen readers */}
            <div className="sr-only">
                <table>
                    <caption>Applications per day</caption>
                    <tbody>
                        {points.filter((point) => point.count > 0).map((point) => (
                            <tr key={point.date.getTime()}><th scope="row">{dayLabel(point.date)}</th><td>{point.count}</td></tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
