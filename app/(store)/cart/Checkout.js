
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { browser } from "react-dom";

import Icon from "@/components/Icon";
import Photo from "@/components/Photo";

import {
  useDB,
  cartTotals,
  setQty,
  removeFromCart,
} from "@/lib/store";

import { unitPrice, sizeLabel } from "@/lib/data";
import { money, localISODate } from "@/lib/format";
import { toast } from "@/lib/toast";

const API_REGION =
  "https://www.emsifa.com/api-wilayah-indonesia/api";

const FIELDS = [
  {
    id: "recipient",
    label: "Recipient Full Name",
    placeholder: "Recipient name",
  },
  {
    id: "email",
    label: "Email for Confirmation",
    placeholder: "email@example.com",
    type: "email",
    icon: "mail",
  },
  {
    id: "street",
    label: "Street Address",
    placeholder: "House number, street name, etc.",
    full: true,
  },
  {
    id: "zip",
    label: "Postal Code",
    placeholder: "40123",
    inputMode: "numeric",
  },
  {
    id: "deliveryDate",
    label: "Preferred Delivery Date",
    type: "date",
  },
];

function validate(form, today, regions) {
  const errors = {};

  if (!form.recipient.trim()) errors.recipient = true;

  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = true;
  }

  if (!form.street.trim()) errors.street = true;
  if (!/^\d{5}$/.test(form.zip.trim())) errors.zip = true;

  if (!regions.province) errors.province = true;
  if (!regions.regency) errors.regency = true;
  if (!regions.district) errors.district = true;
  if (!regions.village) errors.village = true;

  if (!form.deliveryDate || form.deliveryDate < today) {
    errors.deliveryDate = true;
  }

  return errors;
}

export default function Checkout() {
  use(browser("The cart is stored in localStorage."));

  const db = useDB();
  const router = useRouter();

  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState(false);

  // Indonesian region data
  const [provinces, setProvinces] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState("");

  const [regencies, setRegencies] = useState([]);
  const [selectedRegency, setSelectedRegency] = useState("");

  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("");

  const [villages, setVillages] = useState([]);
  const [selectedVillage, setSelectedVillage] = useState("");

  const [regionLoading, setRegionLoading] = useState(false);
  const [regionError, setRegionError] = useState("");

  // Load products
  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load products.");
        return response.json();
      })
      .then((result) => {
        if (!result.success) throw new Error(result.message);
        setProducts(result.data);
      })
      .catch((error) => {
        console.error("Products error:", error);
        setLoadError(true);
      });
  }, []);

  // Load provinces
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        setRegionLoading(true);
        setRegionError("");

        const response = await fetch(`${API_REGION}/provinces.json`);

        if (!response.ok) {
          throw new Error("Failed to load provinces.");
        }

        const data = await response.json();
        setProvinces(data);
      } catch (error) {
        console.error("Province API error:", error);
        setRegionError("Unable to load provinces. Please try again.");
      } finally {
        setRegionLoading(false);
      }
    };

    fetchProvinces();
  }, []);

  // Load regencies when province changes
  useEffect(() => {
    if (!selectedProvince) {
      setRegencies([]);
      setSelectedRegency("");
      setDistricts([]);
      setSelectedDistrict("");
      setVillages([]);
      setSelectedVillage("");
      return;
    }

    const fetchRegencies = async () => {
      try {
        setRegionLoading(true);
        setRegionError("");

        setRegencies([]);
        setSelectedRegency("");
        setDistricts([]);
        setSelectedDistrict("");
        setVillages([]);
        setSelectedVillage("");

        const response = await fetch(
          `${API_REGION}/regencies/${selectedProvince}.json`
        );

        if (!response.ok) {
          throw new Error("Failed to load regencies.");
        }

        setRegencies(await response.json());
      } catch (error) {
        console.error("Regency API error:", error);
        setRegionError("Unable to load regencies. Please try again.");
      } finally {
        setRegionLoading(false);
      }
    };

    fetchRegencies();
  }, [selectedProvince]);

  // Load districts when regency changes
  useEffect(() => {
    if (!selectedRegency) {
      setDistricts([]);
      setSelectedDistrict("");
      setVillages([]);
      setSelectedVillage("");
      return;
    }

    const fetchDistricts = async () => {
      try {
        setRegionLoading(true);
        setRegionError("");

        setDistricts([]);
        setSelectedDistrict("");
        setVillages([]);
        setSelectedVillage("");

        const response = await fetch(
          `${API_REGION}/districts/${selectedRegency}.json`
        );

        if (!response.ok) {
          throw new Error("Failed to load districts.");
        }

        setDistricts(await response.json());
      } catch (error) {
        console.error("District API error:", error);
        setRegionError("Unable to load districts. Please try again.");
      } finally {
        setRegionLoading(false);
      }
    };

    fetchDistricts();
  }, [selectedRegency]);

  // Load villages when district changes
  useEffect(() => {
    if (!selectedDistrict) {
      setVillages([]);
      setSelectedVillage("");
      return;
    }

    const fetchVillages = async () => {
      try {
        setRegionLoading(true);
        setRegionError("");

        setVillages([]);
        setSelectedVillage("");

        const response = await fetch(
          `${API_REGION}/villages/${selectedDistrict}.json`
        );

        if (!response.ok) {
          throw new Error("Failed to load villages.");
        }

        setVillages(await response.json());
      } catch (error) {
        console.error("Village API error:", error);
        setRegionError("Unable to load villages. Please try again.");
      } finally {
        setRegionLoading(false);
      }
    };

    fetchVillages();
  }, [selectedDistrict]);

  const [today] = useState(() => localISODate(new Date()));

  const [form, setForm] = useState(() => ({
    recipient: "",
    email: "",
    street: "",
    zip: "",
    deliveryDate: localISODate(new Date(Date.now() + 864e5)),
  }));

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const totals = cartTotals(db.cart, products || []);
  const empty = db.cart.length === 0;

  const unavailable = db.cart.some(
    (item) => !products?.some((product) => product.id === item.pid)
  );

  const handlePlaceOrder = async () => {
    if (submitting || empty || unavailable) return;

    const found = validate(form, today, {
      province: selectedProvince,
      regency: selectedRegency,
      district: selectedDistrict,
      village: selectedVillage,
    });

    setErrors(found);
    setServerError("");

    if (Object.keys(found).length > 0) return;

    const provinceName = provinces.find(
      (item) => item.id === selectedProvince
    )?.name;

    const regencyName = regencies.find(
      (item) => item.id === selectedRegency
    )?.name;

    const districtName = districts.find(
      (item) => item.id === selectedDistrict
    )?.name;

    const villageName = villages.find(
      (item) => item.id === selectedVillage
    )?.name;

    if (!provinceName || !regencyName || !districtName || !villageName) {
      setServerError("Please select a valid complete delivery address.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipient: form.recipient.trim(),
          email: form.email.trim(),
          street: form.street.trim(),
          zip: form.zip.trim(),

          province: provinceName,
          regency: regencyName,
          district: districtName,
          village: villageName,

          deliveryDate: form.deliveryDate,

          items: db.cart.map((item) => ({
            productId: item.pid,
            size: item.size,
            vase: Boolean(item.vase),
            quantity: item.qty,
            note: item.note || "",
          })),
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        toast("Please sign in before placing your order.");
        router.push("/login?callbackURL=/cart");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      // Clear cart after successful order
      for (let i = db.cart.length - 1; i >= 0; i--) {
        removeFromCart(i);
      }

      toast(`Order #${result.data.orderNumber} placed — thank you!`);
      router.push("/orders");
    } catch (error) {
      console.error("Checkout error:", error);
      setServerError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div className="empty">
        Unable to load your cart.{" "}
        <button
          className="btn btn-outline btn-sm"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!products) {
    return <div className="empty">Loading your cart...</div>;
  }

  return (
    <div className="checkout">
      <div className="stack">
        <section className="card card-pad">
          <h2 className="card-title">Your Studio Bag</h2>

          {empty ? (
            <div className="empty p-8">
              Your studio bag is empty.{" "}
              <Link className="link-arrow" href="/shop">
                Browse arrangements <Icon name="arrowRight" />
              </Link>
            </div>
          ) : (
            db.cart.map((item, i) => {
              const p = products.find(
                (product) => product.id === item.pid
              );

              if (!p) {
                return (
                  <div
                    className="line-item"
                    key={`${item.pid}-${i}`}
                  >
                    <span className="error-text">
                      No longer available
                    </span>

                    <button
                      className="remove"
                      aria-label="Remove unavailable item"
                      onClick={() => removeFromCart(i)}
                      disabled={submitting}
                    >
                      <Icon name="trash" />
                    </button>
                  </div>
                );
              }

              return (
                <div
                  className="line-item"
                  key={`${item.pid}-${i}`}
                >
                  <Link
                    href={`/product/${p.id}`}
                    className="relative block h-14 w-14"
                  >
                    <Photo
                      src={p.img}
                      alt={p.name}
                      width={56}
                      height={56}
                    />
                  </Link>

                  <div>
                    <b>{p.name}</b>

                    <small>
                      {sizeLabel(item.size)} Wrap
                      {item.vase ? " + Stoneware Vase" : ""}
                    </small>

                    {item.note && <small>“{item.note}”</small>}
                  </div>

                  <div className="stepper">
                    <button
                      aria-label="Decrease"
                      onClick={() => setQty(i, item.qty - 1)}
                      disabled={submitting}
                    >
                      -
                    </button>

                    <span>{item.qty}</span>

                    <button
                      aria-label="Increase"
                      onClick={() => setQty(i, item.qty + 1)}
                      disabled={submitting || item.qty >= p.stock}
                    >
                      +
                    </button>
                  </div>

                  <span className="amt">
                    {money(
                      unitPrice(p, item.size, item.vase) * item.qty
                    )}
                  </span>

                  <button
                    className="remove"
                    aria-label="Remove"
                    onClick={() => removeFromCart(i)}
                    disabled={submitting}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              );
            })
          )}
        </section>

        <form
          className="card card-pad"
          noValidate
          onSubmit={(event) => event.preventDefault()}
        >
          <h2 className="card-title">Delivery Details</h2>

          <div className="form-grid">
            {FIELDS.map((f) => {
              const input = (
                <input
                  id={f.id}
                  className={`input ${errors[f.id] ? "invalid" : ""}`}
                  type={f.type || "text"}
                  inputMode={f.inputMode}
                  placeholder={f.placeholder}
                  min={f.type === "date" ? today : undefined}
                  value={form[f.id]}
                  disabled={submitting}
                  onChange={(event) => {
                    setForm({
                      ...form,
                      [f.id]: event.target.value,
                    });

                    setErrors({
                      ...errors,
                      [f.id]: false,
                    });
                  }}
                />
              );

              return (
                <div
                  key={f.id}
                  className={`field ${f.full ? "full" : ""}`}
                >
                  <label htmlFor={f.id}>{f.label}</label>

                  {f.icon ? (
                    <div className="input-icon">
                      <Icon name={f.icon} />
                      {input}
                    </div>
                  ) : (
                    input
                  )}
                </div>
              );
            })}

            {/* Province */}
            <div className="field">
              <label htmlFor="province">Province</label>

              <select
                id="province"
                className={`input ${errors.province ? "invalid" : ""}`}
                value={selectedProvince}
                disabled={submitting || regionLoading}
                onChange={(event) => {
                  setSelectedProvince(event.target.value);
                  setErrors({ ...errors, province: false });
                }}
              >
                <option value="">
                  {regionLoading
                    ? "Loading provinces..."
                    : "Select Province"}
                </option>

                {provinces.map((province) => (
                  <option key={province.id} value={province.id}>
                    {province.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Regency / City */}
            <div className="field">
              <label htmlFor="regency">Regency / City</label>

              <select
                id="regency"
                className={`input ${errors.regency ? "invalid" : ""}`}
                value={selectedRegency}
                disabled={!selectedProvince || submitting || regionLoading}
                onChange={(event) => {
                  setSelectedRegency(event.target.value);
                  setErrors({ ...errors, regency: false });
                }}
              >
                <option value="">Select Regency / City</option>

                {regencies.map((regency) => (
                  <option key={regency.id} value={regency.id}>
                    {regency.name}
                  </option>
                ))}
              </select>
            </div>

            {/* District */}
            <div className="field">
              <label htmlFor="district">District</label>

              <select
                id="district"
                className={`input ${errors.district ? "invalid" : ""}`}
                value={selectedDistrict}
                disabled={!selectedRegency || submitting || regionLoading}
                onChange={(event) => {
                  setSelectedDistrict(event.target.value);
                  setErrors({ ...errors, district: false });
                }}
              >
                <option value="">Select District</option>

                {districts.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Village */}
            <div className="field">
              <label htmlFor="village">Village / Subdistrict</label>

              <select
                id="village"
                className={`input ${errors.village ? "invalid" : ""}`}
                value={selectedVillage}
                disabled={!selectedDistrict || submitting || regionLoading}
                onChange={(event) => {
                  setSelectedVillage(event.target.value);
                  setErrors({ ...errors, village: false });
                }}
              >
                <option value="">Select Village</option>

                {villages.map((village) => (
                  <option key={village.id} value={village.id}>
                    {village.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {regionError && (
            <p className="error-text mt-3">{regionError}</p>
          )}

          {Object.keys(errors).some((key) => errors[key]) && (
            <p className="error-text mt-3">
              Please complete the highlighted delivery details.
            </p>
          )}

          {serverError && (
            <p className="error-text mt-3">{serverError}</p>
          )}
        </form>
      </div>

      <aside className="card card-pad sticky">
        <h2 className="card-title">Order Summary</h2>

        <div className="summary-rows">
          <div className="row">
            <span>Subtotal</span>
            <span>{money(totals.subtotal)}</span>
          </div>

          <div className="row">
            <span>Studio Courier Delivery</span>
            <span>{money(totals.delivery)}</span>
          </div>

          <div className="row">
            <span>Estimated Tax</span>
            <span>{money(totals.tax)}</span>
          </div>

          <div className="row total">
            <span>Total</span>
            <span>{money(totals.total)}</span>
          </div>
        </div>

        <button
          className="btn btn-primary btn-block btn-lg mt-5 disabled:opacity-50"
          disabled={
            empty ||
            unavailable ||
            submitting ||
            regionLoading
          }
          onClick={handlePlaceOrder}
        >
          {submitting
            ? "Processing Order..."
            : `Place Order — ${money(totals.total)}`}
        </button>

        <p className="fine">
          100% freshness guarantee. Free studio replacement within 48 hours.
        </p>
      </aside>
    </div>
  );
}
