import { ContributeClient } from "@/components/app/ContributeClient";
import { getVehicles } from "@/lib/data";

export default async function ContributePage() {
  const vehicles = await getVehicles();
  return <ContributeClient vehicles={vehicles} />;
}
