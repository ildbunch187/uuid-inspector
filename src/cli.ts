import { pathToFileURL } from "node:url";

import {
  generateUuidV4,
  inspectUuid,
  UuidFormatError,
  type UuidInspection,
} from "./uuid.ts";

function usage(): string {
  return [
    "Usage:",
    "  uuidtool --inspect <uuid>",
    "  uuidtool --generate",
    "",
    "Options:",
    "  --inspect <uuid>  Decode version, variant, and fields",
    "  --generate        Print a random UUID v4",
    "  --help            Show this message",
  ].join("\n");
}

function printInspection(result: UuidInspection): void {
  console.log(`UUID: ${result.canonical}`);
  console.log(`Version: ${result.version} (${result.versionLabel})`);
  console.log(`Variant: ${result.variant}`);
  console.log("Fields:");
  console.log(`  time_low: ${result.fields.timeLow}`);
  console.log(`  time_mid: ${result.fields.timeMid}`);
  console.log(`  time_hi_and_version: ${result.fields.timeHighAndVersion}`);
  console.log(`  clock_seq: ${result.fields.clockSeq}`);
  console.log(`  node: ${result.fields.node}`);
}

export function run(argv: string[]): number {
  if (argv.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    console.log(usage());
    return 0;
  }

  let inspectTarget: string | null = null;
  let generate = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--inspect") {
      const value = argv[index + 1];
      if (!value || value.startsWith("-")) {
        console.error("--inspect requires a UUID value.");
        return 2;
      }
      inspectTarget = value;
      index += 1;
    } else if (arg === "--generate") {
      generate = true;
    } else {
      console.error(`Unknown argument: ${arg}`);
      console.error(usage());
      return 2;
    }
  }

  if (generate && inspectTarget) {
    console.error("Choose either --generate or --inspect, not both.");
    return 2;
  }

  if (generate) {
    console.log(generateUuidV4());
    return 0;
  }

  if (inspectTarget) {
    try {
      printInspection(inspectUuid(inspectTarget));
      return 0;
    } catch (error) {
      if (error instanceof UuidFormatError) {
        console.error(`Invalid UUID: ${error.message}`);
        return 2;
      }
      throw error;
    }
  }

  console.error("Expected --inspect <uuid> or --generate.");
  console.error(usage());
  return 2;
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
