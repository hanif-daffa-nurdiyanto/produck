import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/modules/auth/lib/auth";

const GET = (request: Request) => toNextJsHandler(getAuth()).GET(request);
const POST = (request: Request) => toNextJsHandler(getAuth()).POST(request);

export { GET, POST };
