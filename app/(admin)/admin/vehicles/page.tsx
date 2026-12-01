import { VehiclesClient } from "@/components/admin/VehiclesClient";
import { getVehicles } from "@/lib/data";

export default async function AdminVehiclesPage() {
  const vehicles = await getVehicles();
  return <VehiclesClient vehicles={vehicles} />;
}
