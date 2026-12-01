// Fictional demonstration data only. NEVER place real concealed-identification locations here.
export type Vehicle = { id: string; make: string; model: string; year: number; body: string; refs: number; status: "draft" | "published" };

const M: Record<string, string[]> = {
  Toyota: ["Camry", "Corolla", "RAV4"], Honda: ["Civic", "Accord", "CR-V"], Ford: ["F-150", "Escape", "Explorer"],
  Chevrolet: ["Silverado", "Malibu", "Equinox"], Nissan: ["Altima", "Rogue"], BMW: ["3 Series", "X5"], Tesla: ["Model 3", "Model Y"],
};
export const MODELS = M;

const raw: [string, string, number, string][] = [
  ["Toyota", "Camry", 2021, "Sedan"], ["Toyota", "Corolla", 2019, "Sedan"], ["Toyota", "RAV4", 2022, "SUV"],
  ["Honda", "Civic", 2020, "Sedan"], ["Honda", "Accord", 2018, "Sedan"], ["Honda", "CR-V", 2023, "SUV"],
  ["Ford", "F-150", 2021, "Pickup"], ["Ford", "Escape", 2019, "SUV"], ["Ford", "Explorer", 2022, "SUV"],
  ["Chevrolet", "Silverado", 2020, "Pickup"], ["Chevrolet", "Malibu", 2017, "Sedan"], ["Chevrolet", "Equinox", 2021, "SUV"],
  ["Nissan", "Altima", 2019, "Sedan"], ["Nissan", "Rogue", 2022, "SUV"], ["BMW", "3 Series", 2020, "Sedan"],
  ["BMW", "X5", 2021, "SUV"], ["Tesla", "Model 3", 2022, "Sedan"], ["Tesla", "Model Y", 2023, "SUV"],
];
export const VEHICLES: Vehicle[] = raw.map(([make, model, year, body], i) => ({
  id: "VH" + (1000 + i), make, model, year, body, refs: 3 + ((year + model.length) % 3),
  status: year % 7 === 0 ? "draft" : "published",
}));
