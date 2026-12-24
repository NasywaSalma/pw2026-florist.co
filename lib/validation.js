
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
