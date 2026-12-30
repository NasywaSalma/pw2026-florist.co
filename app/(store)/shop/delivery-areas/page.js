import Link from "next/link";
import { connection } from "next/server";

export const metadata = {
  title: "Delivery Areas",
  description: "Find your province and city or regency before entering your delivery address.",
};

const regionApi = "https://www.emsifa.com/api-wilayah-indonesia/api";

async function getRegions(path) {
  const response = await fetch(`${regionApi}/${path}.json`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Unable to load delivery areas.");
  const regions = await response.json();
  if (!Array.isArray(regions) || !regions.every((item) => item?.id && item.name)) {
    throw new Error("Invalid delivery area data.");
  }
  return regions;
}

export default async function DeliveryAreas({ searchParams }) {
  await connection();
  const { province } = await searchParams;
  const provinces = await getRegions("provinces");
  const selected = provinces.find((item) => item.id === province);
  const cities = selected ? await getRegions(`regencies/${selected.id}`) : [];

  return (
    <section className="wrap pt-10">
      <Link className="back-link" href="/shop">Back to Shop</Link>
      <div className="page-head">
        <h1>Delivery Areas</h1>
        <p className="lead">Choose a province to find the city or regency for your delivery address.</p>
      </div>
      <form className="card card-pad flex flex-wrap items-end gap-4" action="/shop/delivery-areas">
        <div className="field grow">
          <label htmlFor="province">Province</label>
          <select id="province" name="province" className="select" defaultValue={selected?.id || ""} required>
            <option value="">Select Province</option>
            {provinces.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" type="submit">View cities and regencies</button>
      </form>
      {selected && (
        <section className="my-8">
          <h2>{selected.name}</h2>
          {cities.length ? (
            <ul className="grid-3 mt-4">
              {cities.map((city) => (
                <li key={city.id} className="card card-pad">{city.name}</li>
              ))}
            </ul>
          ) : (
            <p className="empty">No cities or regencies found for this province.</p>
          )}
        </section>
      )}
      <p className="muted my-6">Address data from Emsifa. <Link className="link-arrow" href="/cart">Go to Checkout</Link></p>
    </section>
  );
}
