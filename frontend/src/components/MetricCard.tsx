import CountUp from "react-countup";

type Props = {
  title: string;
  value: number;
  icon: React.ReactNode;
};

export default function MetricCard({
  title,
  value,
  icon
}: Props) {
  return (<div className="
  bg-slate-900
  rounded-xl
  p-5
  transition-all
  duration-300
  hover:scale-105
  hover:bg-slate-800
">
      <div className="flex justify-between">
        <div>
          <p className="text-slate-400">{title}</p>
<h2 className="text-3xl font-bold mt-2">
  <CountUp
    end={value}
    duration={1}
  />
</h2>
        </div>

        {icon}
      </div>
    </div>
  );
}