import { NextResponse, type NextRequest } from "next/server";
import { bffErrorResponse, extractSafeProxyContext } from "@/lib/api/bff-helpers";
import { getServerSession } from "@/lib/auth/server-session";

export async function GET(request: NextRequest) {
  const { correlationId } = extractSafeProxyContext(request);

  try {
    const user = await getServerSession();
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "No active authenticated session.",
            correlationId,
          },
        },
        { status: 401 },
      );
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}
