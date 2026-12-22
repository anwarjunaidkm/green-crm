export default function DashboardRouteLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-200 border-t-[#176b32]" />
        <p className="mt-3 text-xs text-slate-500">Loading...</p>
      </div>
    </div>
  );
}
