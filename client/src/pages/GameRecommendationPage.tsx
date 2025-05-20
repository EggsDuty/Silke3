import { useEffect, useState } from "react";
import { gameSchema } from "../components/types";
import { DjangoBackend } from "../components/api/axios";
import { z } from "zod";
import { useNavigate } from "react-router";
import LoadingSpinner from "../components/LoadingSpinner";

const recommendedGameSchema = gameSchema.extend({
    genres: z.string().array(),
});
type recommendedGameType = z.infer<typeof recommendedGameSchema>;

function GameRecommendationPage() {
    const navigate = useNavigate();
    const [recommendedGames, setRecommendedGames] = useState<recommendedGameType[] | null>(null);
    const [shouldShowMore, setShouldShowMore] = useState(true);

    async function getInitialRecommendedGames() {
        const recommendedGamesResponse = await DjangoBackend.get('games/recommended/');
        const newGames = z.array(recommendedGameSchema).parse(recommendedGamesResponse.data);

        setRecommendedGames(newGames);
    }

    async function getMoreRecommendations() {
        if (!shouldShowMore) {
            throw "Shouldn't be able to show more recommendations if there were none previously."
        }

        const moreRecommendationResponse = await DjangoBackend.get('games/recommended/more/');
        const newGames = z.array(recommendedGameSchema).parse(moreRecommendationResponse.data);

        if (newGames.length === 0) {
            setShouldShowMore(false);
            return;
        }

        const nextGames = [...recommendedGames!];
        for (const game of newGames) {
            if (!nextGames.some(g => g.id === game.id)) {
                nextGames.push(game);
            }
        }

        if (recommendedGames!.length - nextGames.length === 0) {
            setShouldShowMore(false);
            return;
        } else {
            setRecommendedGames(nextGames);
        }
    }

    function openGamePage(id: number) {
        navigate(`/games/${id}`);
    }

    useEffect(() => {
        getInitialRecommendedGames();
    }, []);

    if (recommendedGames === null) {
        return (
            <div className="ml-auto mt-20">
                <LoadingSpinner />
            </div>
        )
    }

    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Recommended Games Page</h1>
            <div className="w-max mx-auto mt-10 mb-16">
                <div className="flex flex-row justify-center">
                    <p className="text-gray-300 text-xl font-bold py-1 my-3">Games</p>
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
                        {recommendedGames.map((game) => (
                            <tr key={game.id}>
                                <td className="border py-1" style={{ maxWidth: "150px" }}><center><img src={game.image && game.image !== '' ? game.image : "/placeholder.png"}></img></center></td>
                                <td onClick={() => openGamePage(game.id)} className="border px-2 py-1"><center><span className="text-purple-300 hover:text-purple-200 cursor-pointer">{game.name}</span></center></td>
                                <td className="border px-2 py-1"><center>{game.price} €</center></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {shouldShowMore &&
                    <div className="bg-gray-500 m-auto w-[50%] mt-5 mb-16 border p-5 flex items-center justify-center hover:bg-gray-400 cursor-pointer" onClick={getMoreRecommendations}>
                        <button className="text-xl cursor-pointer">More Games</button>
                    </div>
                }
            </div>
        </>
    );
}

export default GameRecommendationPage;