import { copyFileSync, mkdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, ".compound-dist");

type BuildTarget = {
  name: string;
  entrypoint: string;
  outdir: string;
  target: "node" | "browser";
  format: "cjs" | "esm";
  external?: string[];
};

async function runBuild(target: BuildTarget): Promise<void> {
  const result = await Bun.build({
    entrypoints: [path.join(root, target.entrypoint)],
    outdir: path.join(root, target.outdir),
    target: target.target,
    format: target.format,
    external: target.external,
    sourcemap: "external"
  });

  if (!result.success) {
    console.error(`Failed to build ${target.name}`);
    for (const log of result.logs) {
      console.error(log);
    }
    process.exit(1);
  }
}

async function runTailwind(): Promise<void> {
  const binName = process.platform === "win32" ? "tailwindcss.cmd" : "tailwindcss";
  const tailwindBin = path.join(root, "node_modules", ".bin", binName);
  const proc = Bun.spawn(
    [
      tailwindBin,
      "-i",
      path.join(root, "src/renderer/styles.css"),
      "-o",
      path.join(outDir, "renderer/styles.css"),
      "--minify"
    ],
    {
      stdout: "inherit",
      stderr: "inherit"
    }
  );

  const exitCode = await proc.exited;
  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(path.join(outDir, "main"), { recursive: true });
mkdirSync(path.join(outDir, "preload"), { recursive: true });
mkdirSync(path.join(outDir, "renderer"), { recursive: true });

await runBuild({
  name: "main",
  entrypoint: "src/main/index.ts",
  outdir: ".compound-dist/main",
  target: "node",
  format: "cjs",
  external: ["electron"]
});
renameSync(path.join(outDir, "main/index.js"), path.join(outDir, "main/index.cjs"));

await runBuild({
  name: "preload",
  entrypoint: "src/preload/index.ts",
  outdir: ".compound-dist/preload",
  target: "node",
  format: "cjs",
  external: ["electron"]
});
renameSync(
  path.join(outDir, "preload/index.js"),
  path.join(outDir, "preload/index.cjs")
);

await runBuild({
  name: "renderer",
  entrypoint: "src/renderer/index.tsx",
  outdir: ".compound-dist/renderer",
  target: "browser",
  format: "esm"
});

copyFileSync(
  path.join(root, "src/renderer/index.html"),
  path.join(outDir, "renderer/index.html")
);

await runTailwind();
