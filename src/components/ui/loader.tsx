
type LoaderProps = {
  message?: string;
  fullScreen?: boolean;
};

export default function Loader({
  message = "Getting everything ready...",
  fullScreen = false,
}: LoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-5 ${
        fullScreen ? "min-h-screen" : "min-h-62.5"
      }`}
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute h-16 w-16 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700" />

        <span className="text-xl font-bold text-slate-700">
          T
        </span>
      </div>

      <div className="text-center">
        <h2 className="text-xl font-bold text-slate-800">
          TaskFlow
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {message}
        </p>
      </div>
    </div>
  );
}
