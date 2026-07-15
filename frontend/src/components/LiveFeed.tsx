import { useEffect, useRef } from "react";

type Incident = {
    severity: string;
    category: string;
    reason: string;
};

type Props = {
    incidents: Incident[];
};

export default function LiveFeed({
    incidents
}: Props) {
    const bottomRef = useRef<HTMLDivElement>(null);

    // Auto scroll down whenever a new incident arrives
    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [incidents]);

    return (
        <div className="bg-slate-900 rounded-xl p-5 h-[500px] overflow-y-auto text-white custom-scrollbar">
            <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
                <span className="animate-pulse text-red-500">🔴</span> Live Incident Feed
            </h2>
            
            <div className="space-y-4">
                {incidents.map((incident, index) => (
                    <div
                        key={index}
                        className="border-b border-slate-800 pb-3 last:border-0"
                    >
                        <div className="flex items-center justify-between">
                            <span className={`text-sm font-bold uppercase tracking-wider ${
                                incident.severity.toLowerCase().includes('high') || incident.severity.toLowerCase().includes('p1')
                                    ? 'text-red-400' 
                                    : 'text-amber-400'
                            }`}>
                                {incident.severity}
                            </span>
                        </div>
                        
                        <div className="text-sm font-medium mt-0.5 text-slate-200">
                            {incident.category}
                        </div>
                        
                        <div className="text-xs text-slate-400 mt-1 bg-slate-950/40 p-2 rounded border border-slate-850">
                            {incident.reason}
                        </div>
                    </div>
                ))}
                
                {/* Auto Scroll Anchor Box */}
                <div ref={bottomRef} />
            </div>
        </div>
    );
}