export default function ProgressDots({
  total,
  current,
}: {
  total: number;
  current: number;
}) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-2 rounded-full transition-all duration-300 ${
            i === current
              ? "w-6 bg-white"
              : i < current
              ? "w-2 bg-white/70"
              : "w-2 bg-white/30"
          }`}
        />
      ))}
    </div>
  );
}
