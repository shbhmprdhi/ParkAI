export type TicketMode="D"|"A";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export function ticketPayload(id:string,mode:TicketMode):string{
  if(!uuid.test(id)||!["D","A"].includes(mode))throw Error("Invalid ticket identifier.");
  return "PARKAI:1:"+mode+":"+id;
}
export function parseTicket(payload:string,mode:TicketMode):string{
  const parts=payload.trim().split(":");
  if(parts.length!==4||parts[0]!=="PARKAI"||parts[1]!=="1"||parts[2]!==mode||!uuid.test(parts[3]))throw Error("Invalid ticket or wrong workspace.");
  return parts[3];
}
