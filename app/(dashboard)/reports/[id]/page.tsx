import EmployeeReportView from "@/components/Reports/EmployeeReportView";

export default async function ReportViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EmployeeReportView employeeId={id} />;
}
