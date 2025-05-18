import { useEffect, useState } from "react";
import { useAuth } from "../components/api/AuthProvider";

import { developerSchema, developerType, gameType, gamesSchema } from "../components/types";

import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import { Description, Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useNavigate } from "react-router";
import { DjangoBackend } from "../components/api/axios";

interface GameToBeDeleted {
    id: number,
    name: string
}

function CartViewPage() {
    const navigate = useNavigate();

    const { user, loading } = useAuth();
    const [price, setPrice] = useState(0);
    const [gameToBeDeleted, setGameToBeDeleted] = useState<GameToBeDeleted | null>();
    const [games, setGames] = useState<gameType[]>([]);
    const [successMessage, setSuccessMessage] = useState(false);

    async function getCartPrice() {
        if (user) {
            const price = await DjangoBackend.get(`/carts/${user.id}`);
            if (price) {
                setPrice(price.data.price);
            }
        }
    }

    async function getCartGames() {
       const gottenGames = await DjangoBackend.get('/carts');
       console.log('gotten games ', gottenGames.data);
       const gamesList = gamesSchema.parse(gottenGames.data.games);
       setGames(gamesList);
    }

    useEffect(() => {
        getCartPrice();
        getCartGames();
        console.log('user', user?.id);
        console.log('games', games)
        console.log('price', price)

    }, [user]);

    useEffect(() => {
        if (gameToBeDeleted) {
            deleteGame(gameToBeDeleted?.id);
        }
    }, [gameToBeDeleted]);

    function openGameEditPage(id: number) {
        navigate(`/developer/games/${id}/edit`);
    }

    function openAddGamePage() {
        navigate(`/developer/games/create`);
    }

   // function refresh() {
   //     setGames((prev) => {
   //         const otherGames: gameType[] = [];
   //         for (const game of prev) {
   //             if (game.id !== gameToBeDeleted!.id) {
   //                 otherGames.push(game);
   //             }
   //         }
   //         return otherGames;
   //     });
   //    
   // }

   async function deleteGame(id: number) {
       console.log('id to be deleted', id);
       console.log('gametobedeleted', gameToBeDeleted?.name);
       console.log('price before deleting game:', price);
       await DjangoBackend.delete(`/carts/${id}/`);
       setSuccessMessage(true);
       getCartPrice();
       console.log('price after deleting game:', price);
       getCartGames();
    };

   useEffect(() => {
    if (successMessage) {
        const timer = setTimeout(() => setSuccessMessage(false), 5000);
        return () => clearTimeout(timer);
    }
    }, [successMessage]);

    function hasGames(list: gameType[]): boolean {
        return list.length > 0;
    }

    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Cart</h1>
            <div className="w-max ml-40 mt-10">
                <div className="flex flex-row justify-center">
                    <p className="text-gray-300 text-xl font-bold py-1 my-3">Games</p>                  
                </div>
                { successMessage ?  (
                    <div className="font-bold border-3 border-green-700 text-green-700 bg-green-200 rounded-md px-4 py-1 my-3">
                        <p className="align-middle inline-block font-mono text-lg">Game "{gameToBeDeleted?.name}" was succesfully deleted.</p>
                    </div>)
                : (<></>)}
                <table className="border-collapse text-gray-300 text-lg m-auto font-mono min-w-[1100px]">
                    <thead>
                        <tr className="bg-black/40">
                            <th className="border px-2 py-1 font-bold">Name</th>
                            <th className="border px-2 py-1 font-bold">Price</th>
                            <th className="border px-2 py-1 font-bold">Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        { hasGames(games) && (
                            <>
                            {games.map((game) => (
                                <tr key={game.id}>
                                    <td className="border px-2 py-1"><span className="text-purple-300 hover:text-purple-200 cursor-pointer">{game.name}</span></td>
                                    <td className="border px-2 py-1">{game.price}</td>
                                    <td className="border px-2 py-1"><TrashIcon className="h-8 cursor-pointer m-auto text-red-400"  onClick={() => setGameToBeDeleted({id: game.id, name: game.name})}/></td>
                                </tr>
                            ))}
                                <tr>
                                    <td  className="border px-2 py-1 text-right">All price:</td>
                                    <td  className="border px-2 py-1">{price}</td>
                                    <td>
                                        <div className="flex flex-row border font-bold text-gray-300 bg-black/60 rounded-md px-4 py-1 my-3 mr-2 ml-3 cursor-pointer">
                                            <p className="mx-auto align-middle inline-block font-mono text-lg">Pay </p>
                                        </div>    
                                    </td>
                                </tr>
                            </>
                        )}
                    </tbody>
                </table>
                {hasGames(games) === false && <p className="text-gray-300">Cart has no games.</p>}
            </div>
        </>
    );
}

export default CartViewPage;