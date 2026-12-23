const STYLES = {
"Out for Delivery": "badge-orange",
Delivered: "badge-green",
Preparing: "badge-grey",
Cancelled: "badge-red",
};
export default function StatusBadge({ status }) {
return <span className={`badge ${STYLES[status] || "badge-grey"}`}>{status}</span>;
}