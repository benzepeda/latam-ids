import { run } from "./cli-run";

const color =
  !("NO_COLOR" in process.env) &&
  (Boolean(process.env.FORCE_COLOR) || Boolean(process.stdout.isTTY));

process.exitCode = run(process.argv.slice(2), {
  out: (text) => process.stdout.write(text + "\n"),
  err: (text) => process.stderr.write(text + "\n"),
  color,
});
