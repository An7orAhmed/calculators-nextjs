export default function CalculatorsLoading() {
  return (
    <section className="space-y-5">
      <div className="skeleton h-14 rounded-3xl" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="skeleton h-48 rounded-3xl" />
        <div className="skeleton h-48 rounded-3xl" />
        <div className="skeleton h-48 rounded-3xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, index) => (
          <div key={index} className="skeleton h-56 rounded-3xl" />
        ))}
      </div>
    </section>
  );
}
