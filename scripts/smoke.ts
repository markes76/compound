import path from "node:path";

const root = process.cwd();

const build = Bun.spawn(["bun", "run", "build"], {
  cwd: root,
  stdout: "inherit",
  stderr: "inherit"
});

const buildExit = await build.exited;
if (buildExit !== 0) {
  process.exit(buildExit);
}

const electronBin = path.join(
  root,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "electron.cmd" : "electron"
);

const electron = Bun.spawn([electronBin, path.join(root, ".compound-dist/main/index.cjs")], {
  cwd: root,
  stdout: "inherit",
  stderr: "inherit",
  env: {
    ...process.env,
    COMPOUND_SMOKE_EXIT_MS: "500"
  }
});

process.exit(await electron.exited);
