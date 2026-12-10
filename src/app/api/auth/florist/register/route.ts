import { handleFloristAuth } from "@/lib/florist-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handleFloristAuth(request, "register");
}
