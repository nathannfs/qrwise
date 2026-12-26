import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/api/auth"

export const { GET, POST } = toNextJsHandler(auth)
