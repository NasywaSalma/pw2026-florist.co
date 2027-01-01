/* Aturan harga dan status pesanan. Data produk ada di prisma/seed.cjs. */
export const DELIVERY_FEE = 12000;
export const TAX_RATE = 0.085;
export const VASE_PRICE = 5000;
export const SIZES = [
{ key: "petite", label: "Petite", delta: -15000 },
{ key: "classic", label: "Classic", delta: 0 },
{ key: "grand", label: "Grand", delta: 15000 },
];
export function unitPrice(product, sizeKey, vase) {
const size = SIZES.find((s) => s.key === sizeKey) || SIZES[1];
return Math.max(10, product.price + size.delta) + (vase ? VASE_PRICE : 0);
}
export function sizeLabel(key) {
return (SIZES.find((s) => s.key === key) || SIZES[1]).label;
}
export const STATUSES = ["Preparing", "Out for Delivery", "Delivered", "Cancelled"];