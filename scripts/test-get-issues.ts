import "server-only";
import { getIssues } from "@/server/db/queries/issues";
import { getIssueByNumber } from "@/server/db/queries/issues";


async function main() {
  const rows = await getIssues({
    state: "all",
    category: "bug",
    needsInfo: false,
  }); // expect your 2 bugs


  const start = performance.now();
  console.log(await getIssueByNumber(103549));
  console.log(await getIssueByNumber(1));
  console.log(`${Math.round(performance.now() - start)} ms`);

}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
