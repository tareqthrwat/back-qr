declare module "morgan" {
  import type { RequestHandler } from "express";

  type Format = "combined" | "common" | "dev" | "short" | "tiny" | string;

  export default function morgan(format: Format): RequestHandler;
}
