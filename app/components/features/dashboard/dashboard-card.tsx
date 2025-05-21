interface props {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export default function DashboardCard({ title, description, icon }: props) {
  return (
    <div className="shadow-sm rounded-lg p-8">
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold text-center text-3xl flex flex-row items-center justify-center">
            <div className="mr-2 text-neutral-600">{icon}</div>
            <div>{title}</div>
          </h2>
          <p className="text-sm text-neutral-600">{description}</p>
        </div>
      </div>
    </div>
  );
}
