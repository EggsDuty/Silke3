import { useEffect, useState } from "react";
import { gameSchema, gameType } from "../components/types";
import { DjangoBackend } from "../components/api/axios";
import { z } from "zod";
import { useNavigate } from "react-router";

function GameRecommendationPage() {
    const navigate = useNavigate();
    const [recommendedGames, setRecommendedGames] = useState<gameType[] | null>(null);
    const [shouldShowMore, setShouldShowMore] = useState(true);

    async function getInitialRecommendedGames() {
        const recommendedGamesResponse = await DjangoBackend.get('games/recommended/');
        const newGames = z.array(gameSchema).parse(recommendedGamesResponse.data);

        setRecommendedGames(newGames);
    }

    async function getMoreRecommendations() {
        if (!shouldShowMore) {
            throw "Shouldn't be able to show more recommendations if there were none previously."
        }

        const moreRecommendationResponse = await DjangoBackend.get('games/recommended/more/');
        const newGames = z.array(gameSchema).parse(moreRecommendationResponse.data);

        if (newGames.length === 0) {
            setShouldShowMore(false);
            return;
        }

        const nextGames = [...recommendedGames!];
        for (const game of newGames) {
            if (!nextGames.some(g => g.name === game.name)) {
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

    function gameClicked(id: number) {
        navigate(`/games/${id}/`);
    }

    useEffect(() => {
        getInitialRecommendedGames();
    }, []);

    if (recommendedGames === null) {
        return (
            <h1>Loading...</h1>
        )
    }

    return (
        <div className="grid grid-cols-3 gap-x-5 gap-y-5 p-10">
            {recommendedGames.map((game) =>
                <div key={game.id} className="bg-gray-500 border p-5 flex flex-col">
                    <img src={game.image ? game.image : "/placeholder.png"} className="h-auto w-[20vw] block m-auto" />
                    <div className="flex justify-around mt-1">
                        <h2 className="text-xl text-purple-300 hover:underline cursor-pointer" onClick={() => gameClicked(game.id)}>{game.name}</h2>
                        <h2 className="text-xl">{game.price}</h2>
                    </div>
                </div>
            )}
            {shouldShowMore &&
                <div className="bg-gray-500 border p-5 flex items-center justify-center hover:bg-gray-400 cursor-pointer" onClick={getMoreRecommendations}>
                    <button className="text-2xl cursor-pointer">More Games</button>
                </div>
            }
        </div>
    );
}

export default GameRecommendationPage;