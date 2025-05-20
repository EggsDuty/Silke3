import { useEffect, useState } from "react"
import { DjangoBackend } from "../components/api/axios"
import { useNavigate } from "react-router"

export default function WalletPage() {
    const [sum, setSum] = useState(0)
    const navigate = useNavigate()
    async function getWalletData() {
        await DjangoBackend.get("/wallet_sum").then((res) => setSum(res.data.sum))
    }
    useEffect(()=>{
        getWalletData();
    },[])
    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Wallet</h1>
            <div className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20 mb-20">
                <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
                    <label>Amount</label>
                    <h3 className="border p-1 bg-black/50 rounded-sm">{sum}</h3>
    
                </div>
                <div className="flex gap-4">
                    <button className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="button" onClick={()=>{navigate("/wallet/add")}}>Add funds</button>
                </div>
            </div>
        </>
    )
}