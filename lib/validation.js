const isText = (value, max) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;

export const isEmail = (value) =>
  isText(value, 254) && /^\S+@\S+\.\S+$/.test(value.trim());

export function isValidMessage(data) {
  return (
    isText(data?.name, 100) &&
    isEmail(data.email) &&
    isText(data.topic, 100) &&
    isText(data.message, 2000)
  );
}

export function isValidProduct(data) {
  const price = Number(data?.price);
  const stock = Number(data?.stock);

  return (
    isText(data?.name, 120) &&
    isText(data.category, 120) &&
    isText(data.desc, 300) &&
    price > 0 &&
    price < 1e8 && // batas kolom Decimal(10, 2)
    Number.isInteger(stock) &&
    stock >= 0 &&
    stock <= 1e6 &&
    [data.long, data.care].every(
      (value) => value == null || (typeof value === "string" && value.length <= 2000)
    ) &&
    // Foto dari /public/img atau hasil unggah yang sudah dikecilkan form.
    (!data.img ||
      (typeof data.img === "string" &&
        data.img.length <= 1_000_000 &&
        /^(\/img\/|data:image\/jpeg;base64,)/.test(data.img)))
  );
}