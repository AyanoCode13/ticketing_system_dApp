"use client"
import React from "react";
import { useBlockchain } from "../providers/blockchain.provider";
import { getORSbyOwner } from "../utils/server.functions";
import TicketCard from "./ticket.card";



export default function TicketsList(){
  const { account } = useBlockchain();

  const [tickets, setTickets] = React.useState([])
  React.useEffect(()=>{
   const getTickets = async ()=>{
    if (!account) {
      setTickets([])
      return
    }
    try {
      const res = await getORSbyOwner(account)
      setTickets(res)
    } catch {
      setTickets([])
    }
   }
    getTickets()
  },[account])
   
    return (
    <>
        
        <h1 className="text-4xl text-white text-center">My Tickets</h1>
        <div className="flex flex-row flex-wrap gap-2 justify-center items-center mt-5">
      {
        tickets && tickets.map((ticket:any) => {
     
          return (
            <React.Fragment key={ticket.id}>
              {(account && !ticket.date_unpinned && ticket.metadata.keyvalues.owner.toUpperCase() === account.toUpperCase() ) && <TicketCard ticket={ticket}/>}
            </React.Fragment>
            
            
          )
        })
      }</div>
    </>
        
    )

}