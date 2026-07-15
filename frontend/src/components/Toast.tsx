type Props = {

    severity: string;

    category: string;

    reason: string;

};

export default function Toast({

    severity,

    category,

    reason

}: Props) {

    const color =

        severity.toLowerCase().includes("high") ||

        severity.toLowerCase().includes("critical") ||

        severity.toLowerCase().includes("p1")

            ? "border-red-500"

            : severity.toLowerCase().includes("major") ||

              severity.toLowerCase().includes("p2")

            ? "border-yellow-500"

            : "border-green-500";

    return (

        <div
            className={`
                bg-slate-900
                border-l-4
                ${color}
                rounded-lg
                shadow-xl
                p-4
                w-96
                animate-pulse
            `}
        >

            <div className="font-bold">

                {severity}

            </div>

            <div className="text-sm mt-2">

                {category}

            </div>

            <div className="text-slate-400 text-sm mt-2">

                {reason}

            </div>

            <div className="text-xs mt-3 text-slate-500">

                Just now

            </div>

        </div>

    );

}