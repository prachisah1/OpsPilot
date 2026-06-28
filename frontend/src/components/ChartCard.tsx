type Props = {
  title: string;
  children: React.ReactNode;
};

export default function ChartCard({
  title,
  children
}: Props) {
  return (
    <div className="bg-slate-900 rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-4">
        {title}
      </h2>

      {children}
    </div>
  );
}