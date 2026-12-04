import { optimizePreviews } from "./lib/previews";

optimizePreviews().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
