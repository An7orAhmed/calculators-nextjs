export default function GlobalLoading() {
  return (
    <section className="space-y-5">
      <div className="skeleton h-14 w-80 rounded-2xl" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="skeleton h-56 rounded-3xl" />
        ))}
      </div>
    </section>
  );
}
