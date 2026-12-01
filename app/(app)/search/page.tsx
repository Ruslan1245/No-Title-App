import { SearchClient } from "@/components/app/SearchClient";
import { getVehicles } from "@/lib/data";
import { MODELS, YEARS } from "@/lib/demo-data";

export default async function SearchPage() {
  const vehicles = await getVehicles();
  return <SearchClient vehicles={vehicles} models={MODELS} years={YEARS} />;
}
