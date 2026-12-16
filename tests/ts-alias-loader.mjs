import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "server-only") {
    return {
      shortCircuit: true,
      url: "data:text/javascript,export default {};",
    };
  }
  if (specifier === "next/cache") {
    return {
      shortCircuit: true,
      url: "data:text/javascript,export function revalidatePath(){} export function revalidateTag(){}",
    };
  }
  if (specifier === "next/headers") {
    return {
      shortCircuit: true,
      url: "data:text/javascript,export async function headers(){ return new Headers(); }",
    };
  }

  let candidate = specifier;
  if (specifier.startsWith("@/")) {
    candidate = path.join(ROOT, specifier.slice(2));
  } else if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    context.parentURL?.startsWith("file:")
  ) {
    candidate = path.resolve(
      path.dirname(new URL(context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, "$1")),
      specifier,
    );
  } else {
    return nextResolve(specifier, context);
  }

  for (const ext of ["", ".ts", ".tsx", ".mjs", ".js", ".json"]) {
    const withExt = candidate + ext;
    if (fs.existsSync(withExt) && fs.statSync(withExt).isFile()) {
      const attrs = withExt.endsWith(".json")
        ? { format: "json", importAttributes: { type: "json" } }
        : {};
      return {
        shortCircuit: true,
        url: pathToFileURL(withExt).href,
        ...attrs,
      };
    }
  }

  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".json")) {
    return nextLoad(url, {
      ...context,
      importAttributes: { ...context.importAttributes, type: "json" },
    });
  }
  return nextLoad(url, context);
}
