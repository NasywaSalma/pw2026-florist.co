import { headers } from "next/headers";
import { auth } from "@/lib/auth";
export async function requireAdmin() {
const session = await auth.api.getSession({
headers: await headers(),
});
if (!session?.user) {
return {
authorized: false,
status: 401,
message: "Unauthorized",
};
}
if (session.user.role !== "admin") {
return {
authorized: false,
status: 403,
message: "Forbidden",
};
}
return {
authorized: true,
user: session.user,
};
}