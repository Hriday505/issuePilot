import {IssueDetailView} from "@/components/issues/issue-detail-view"
import {  getIssueByNumber } from "@/server/db/queries/issues";
import { Suspense } from "react";
import {  issueNumberSchema } from "@/lib/issue-params";
import { notFound } from "next/navigation";
import IssueDetailLoading from  "./loading"

type Props = Pick<PageProps<"/issues/[number]">, "params">;




async function IssueDetails({ params }: Props) {


  const result = issueNumberSchema.safeParse(await params);

    if(!result.success) return  notFound();
  
    const issue = await getIssueByNumber(result.data.number) 
     
    if(!issue) return notFound();

  return <IssueDetailView issue={issue} />;
}


export default function IssueDetailsPage({ params }: Props) {

  return (
    <main className="p-6 bg-white">

        <div className="mt-8">

              
                <IssueDetails params={params}></IssueDetails>


        </div>
     
    </main>
  );
}
