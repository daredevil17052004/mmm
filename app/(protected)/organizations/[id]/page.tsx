export default function OrgDetailPage({ params }: { params: { id: string } }) {
  return <div className="text-white">Organization {params.id}</div>;
}
