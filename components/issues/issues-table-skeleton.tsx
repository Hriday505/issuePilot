

export function IssuesTableSkeleton({rows=5}:{rows ?: number}){



    return (


           <div className="w-full h-screen overflow-hidden rounded-lg border border-gray-200 " role="status">
              
              <span className="sr-only">Loading issues…</span>

            <table className="w-full border-collapse text-left">

                 {/* Table Header */}

                 <thead className="bg-gray-50 border-b border-gray-200">

                    <tr>
                      
                      <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200 animate-pulse"></div></th>
                      <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200  animate-pulse"></div></th>
                      <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200  animate-pulse"></div></th>
                      <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200  animate-pulse"></div></th>
                       <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200 animate-pulse"></div></th>
                      <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200  animate-pulse"></div></th>
                      <th className="p-4"><div className="h-4 w-24 rounded bg-gray-200  animate-pulse"></div></th>
                    </tr>


                 </thead>


                 <tbody className="bg-white divide-y divide-gray-200">

                    {Array.from({length:rows}).map((_,rowIndex)=> (

                       <tr key={rowIndex}>

                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>
                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>
                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>
                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>
                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>
                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>
                        <td className="p-4"><div className="h-4 w-28 rounded bg-gray-200  animate-pulse" ></div></td>

                       </tr>


                    ))}

                 </tbody>


            </table>


           </div>


    )
}