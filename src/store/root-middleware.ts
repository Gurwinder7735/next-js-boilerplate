import { type Middleware } from "@reduxjs/toolkit";
import { baseApi } from "@/lib/api/root-api";

export const rootMiddleware: Middleware[] = [baseApi.middleware];
