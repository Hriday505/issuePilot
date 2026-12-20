import "server-only";
import { getIssues } from "@/server/db/queries/issues";

async function main() {
  const rows = await getIssues({
    state: "all",
    category: "bug",
    needsInfo: false,
  }); // expect your 2 bugs

  console.log(rows);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
