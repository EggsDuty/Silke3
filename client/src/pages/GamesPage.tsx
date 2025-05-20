import { useEffect, useState } from "react";
import { gameListItemType, gameListSchema } from "../components/types";
import { useNavigate } from "react-router";
import { DjangoBackend } from "../components/api/axios";
import { ArrowRightIcon } from "@heroicons/react/16/solid";


function GamesPage() {
    const navigate = useNavigate();

    const [games, setGames] = useState<gameListItemType[]>();

    async function retrieveAllPublishedGames() {
        const gamesList = await DjangoBackend.get('/displayGames');
        const allGamesList = gameListSchema.parse(gamesList.data);

        setGames(allGamesList);
    }

    useEffect(() => {
        retrieveAllPublishedGames();
    }, []);

    function openGamePage(id: number) {
        navigate(`/games/${id}`);
    }


    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Games Page</h1>
            <div className="w-max mx-auto mt-10">
                <div className="flex flex-row justify-center relative">
                    <p className="text-gray-300 text-xl font-bold py-1 my-3">Games</p>
                    <div className="flex flex-row py-1 my-3 absolute ml-auto right-5 items-center group">
                        <button className="text-purple-300 text-xl font-bold group-hover:underline" onClick={() => navigate('/games/recommended')}>View Recommended Games</button>
                        <ArrowRightIcon className="h-6 text-purple-300" />
                    </div>
                </div>
                <table className="border-collapse text-gray-300 text-lg m-auto font-mono min-w-[1100px]">
                    <thead>
                        <tr className="bg-black/40">
                            <th className="border px-2 py-1 font-bold">Image</th>
                            <th className="border px-2 py-1 font-bold">Name</th>
                            <th className="border px-2 py-1 font-bold">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {games && games.map((game) => (
                            <tr key={game.id}>
                                <td className="border py-1" style={{ maxWidth: "150px" }}><center><img src={game.image && game.image !== '' ? game.image : "/placeholder.png"}></img></center></td>
                                <td onClick={() => openGamePage(game.id)} className="border px-2 py-1"><center><span className="text-purple-300 hover:text-purple-200 cursor-pointer">{game.name}</span></center></td>
                                <td className="border px-2 py-1"><center>{game.price} €</center></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!games && <p>No games found.</p>}
            </div>
        </>
    );
}

export default GamesPage;