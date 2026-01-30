export default function OrgSettingsPage({ params }: { params: { id: string } }) {
  return <div className="text-white">Settings for {params.id}</div>;
}
