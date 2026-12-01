import { VehiclesClient } from "@/components/admin/VehiclesClient";
import { getAdminVehicles } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminVehiclesPage() {
  const vehicles = await getAdminVehicles();
  return <VehiclesClient vehicles={vehicles} />;
}
