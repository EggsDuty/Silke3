import { gameSchema, gameType } from "../components/types";
import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";

function GamePage() {
    const { id } = useParams();

    const [gameInfo, setGameInfo] = useState<gameType>();

    async function getGame() {
        const response = await fetch(`http://localhost:8000/developer/games/${id}`);
        if (response.ok) {
            const json = await response.json();
            const game = gameSchema.parse(json);
            setGameInfo(game);
        }
    }

    useEffect(() => {
        getGame();
    }, []);

    if (gameInfo === undefined) {
        return;
    }

    return (
        <div className="text-gray-300 px-30">
            <h1 className="text-4xl text-gray-300 font-bold mt-30">{gameInfo.name}</h1>
            <hr className="mb-5 mt-3" />
            <div className="flex flex-row mt-3 space-x-5 h-52 items-center mx-auto w-[50vw]">
                <img className="h-52 w-auto border" src="/placeholder.png"></img>
                <div className="flex flex-col space-y-3 h-full">
                    <p><b>Developer: </b>[developer]</p>
                    <p><b>Release date: </b>{gameInfo.release_date}</p>
                    <p><b>Price: </b>{gameInfo.price}</p>
                </div>
                <div className="flex flex-row items-center space-x-3 border-2 ml-auto mr-3 rounded-md px-5 py-2 h-15 cursor-pointer hover:text-white">
                    <p className="">Add to Cart</p>
                    <ShoppingCartIcon className="h-10" />
                </div>

            </div>
            <hr className="mb-3 mt-5 w-[60vw] m-auto" />
            <div className="mt-20 flex flex-row justify-between mx-auto w-[50vw]">
                <div className="flex flex-col space-y-2">
                    <h3 className="font-bold text-xl text-center">Description</h3>
                    <p className="w-[30vw]">Trapped forever in a realm of eldritch evil where even death is not an
                        escape, four determined Survivors face a bloodthirsty Killer in a vicious
                        game of nerve and wits. Pick a side and step into a world of tension
                        and terror with horror gaming's best asymmetrical multiplayer.</p>
                </div>

                <div className="flex flex-col space-y-2">
                    <h3 className="text-xl font-bold text-center">Hardware Requirements</h3>
                    <p><b>OS: </b>Windows 10</p>
                    <p><b>Processor: </b>Intel Core i3-4170</p>
                    <p><b>RAM: </b>16GB</p>
                    <p><b>Graphics Card: </b>GeForce GTX 460 1GB</p>
                    <p><b>Disk Space: </b>512GB</p>
                </div>
            </div>
        </div>
    );
}

export default GamePage;