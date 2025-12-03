import RoleGuard from '../components/RoleGuard';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard requireAdmin={true} fallbackRoute="/login">
      {children}
    </RoleGuard>
  );
}