import { isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { build, type Rolldown } from "vite";
import { expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/index.ts", import.meta.url));
const isPackage = (id: string) => !id.startsWith(".") && !isAbsolute(id);

/** Every package the entry reaches, whichever of its names a page takes. */
async function packagesOf(entry: string): Promise<string[]> {
  const built = (await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: { entry, formats: ["es"] },
      rolldownOptions: { external: isPackage, treeshake: false },
    },
  })) as Rolldown.RolldownOutput[];
  return built.flatMap((each) => each.output).flatMap((f) => (f.type === "chunk" ? f.imports : []));
}

it("the root entry brings no Solid to a page that has none", async () => {
  const packages = await packagesOf(ENTRY);
  expect(packages).toContain("cva");
  expect(packages.filter((id) => id.includes("solid"))).toEqual([]);
});
