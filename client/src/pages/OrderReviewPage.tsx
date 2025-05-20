import { useForm } from "react-hook-form";
import { userSchema, userType } from "../components/types";
import { useEffect, useState } from "react";
import { useAuth } from "../components/api/AuthProvider";
import { gameListItemType, gameListSchema } from "../components/types";
import { useNavigate } from "react-router";

import { DjangoBackend } from "../components/api/axios";
import { useParams } from "react-router";

function OrderReviewPage() {
    const navigate = useNavigate();
    const [order, setOrder]=useState("");
    const [sum, setSum]=useState("");
    const [games, setGames] = useState<gameListItemType[]>([]);
    const [transactionError, setTransactionError] = useState("");
    const [valid, setValid] = useState(true)

    let {id} = useParams();

    async function handleRetrieveOrder() {
        const orderData = await DjangoBackend.get(`/checkout/retrieveOrderData/${id}`)
        if (orderData) {
            const gamesList = gameListSchema.parse(orderData.data.games);
            setGames(gamesList);
            setOrder(orderData.data.order);
            setSum(orderData.data.sum);
        }
    }   

    useEffect(() => {
      handleRetrieveOrder();
    },[]);

    async function handleConfirmOrder() {
        console.log('sum', sum )
        const status = await DjangoBackend.post(`/checkout/buyAttempt/`, {orderid: id, sum: sum})
        console.log('status', status);
        if (status.data.valid) {
            navigate(`/carts`);
        } else {
            setValid(status.data.valid);
            setTransactionError(status.data.message);
        }
    }

    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Order Review Page</h1>
            <div className="w-max ml-40 mt-10">
            { !valid ?  (
                <div className="font-bold border-3 border-red-700 text-red-700 bg-red-200 rounded-md px-4 py-1 my-3">
                    <p className="align-middle inline-block font-mono text-lg">{transactionError}</p>
                </div>)
            : (<></>)}
            <table className="border-collapse text-gray-300 text-lg m-auto font-mono min-w-[1000px]">
            <tbody>
                <tr>
                    <td className="border px-2 py-1 bg-black/40" >
                        <p>Address</p>
                    </td>
                    <td className="border px-2 py-1" >
                        <p>{order.address}</p>
                    </td>
                </tr>
                <tr>
                    <td className="border px-2 py-1 bg-black/40" >
                        <p>Post Code</p>
                    </td>
                    <td className="border px-2 py-1" >
                        <p>{order.post_code}</p>
                    </td>
                </tr>
                <tr>
                    <td className="border px-2 py-1 bg-black/40" >
                        <p>Phone Number</p>
                    </td>
                    <td className="border px-2 py-1" >
                        <p>order.phone_number</p>
                    </td>
                </tr>
            </tbody>
            </table> 

            <table className="border-collapse text-gray-300 text-lg m-auto font-mono min-w-[1000px] my-4">
                <thead>
                    <tr className="bg-black/40">
                        <th className="border px-2 py-1 font-bold">Name</th>
                        <th className="border px-2 py-1 font-bold">Price</th>
                    </tr>
                </thead>
                <tbody>
                    {games.map((game) => (
                    <tr key={game.id}>
                        <td className="border px-2 py-1"><span className="text-purple-300 hover:text-purple-200 cursor-pointer">{game.name}</span></td>
                        <td className="border px-2 py-1">{game.price}</td>
                    </tr>
                ))}
                </tbody>
            </table>

            <table className="border-collapse text-gray-300 text-lg m-auto font-mono min-w-[1000px]" >
                <tbody>
                <tr>
                    <td className="border px-2 py-1 bg-black/40" >
                        <p>Price</p>
                    </td>
                    <td className="border px-2 py-1" >
                        <p>{sum}</p>
                    </td>
                </tr>
                </tbody>
            </table>
            <button className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="button" onClick = {handleConfirmOrder}>Pay for the order</button>
            </div>
        </>
    );
}

export default OrderReviewPage;