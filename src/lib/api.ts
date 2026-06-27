import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function noStoreJson(body: unknown, init?: ResponseInit) {
  const response = NextResponse.json(body, init);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export function unauthorized() {
  return noStoreJson({ error: "unauthorized" }, { status: 401 });
}

export function badRequest(error: unknown) {
  if (error instanceof ZodError) {
    return noStoreJson(
      { error: "invalid_request", issues: error.issues },
      { status: 400 },
    );
  }

  return noStoreJson({ error: "invalid_request" }, { status: 400 });
}
