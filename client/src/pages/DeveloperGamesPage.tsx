import { useEffect, useState } from "react";
import { developerSchema, gameSchema, gameType } from "../components/types";
import { z } from "zod";

import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import { Description, Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useNavigate, useParams } from "react-router";

interface GameToBeDeleted {
    id: number,
    name: string
}

const developerNoIdSchema = developerSchema.omit({ id: true });
type developerNoIdType = z.infer<typeof developerNoIdSchema>;

function DeveloperGamesPage() {
    const navigate = useNavigate();
    const { developerId } = useParams();

    const [gameToBeDeleted, setGameToBeDeleted] = useState<GameToBeDeleted | null>();
    const [deletePopupOpen, setDeletePopupOpen] = useState(false);
    const [gameDeletedPopupOpen, setGameDeletedPopupOpen] = useState(false);
    const [developer, setDeveloper] = useState<developerNoIdType>();
    const [developerGames, setDeveloperGames] = useState<gameType[]>([]);

    async function retrieveAllDeveloperInfo() {
        const developerResponse = await fetch(`http://localhost:8000/developers/${developerId}`);

        const developerJson = await developerResponse.json()
        const gottenDeveloper = developerNoIdSchema.parse(developerJson);

        const gameResponse = await fetch(`http://localhost:8000/developers/${developerId}/games`);

        const gamesJson = await gameResponse.json();
        const gottenGames = z.array(gameSchema).parse(gamesJson);

        setDeveloper(gottenDeveloper);
        setDeveloperGames(gottenGames);
    }

    useEffect(() => {
        retrieveAllDeveloperInfo();
    }, []);

    function openGameEditPage(id: number) {
        navigate(`/developers/${developerId}/games/${id}/edit`);
    }

    function openAddGamePage() {
        navigate(`/developers/${developerId}/games/create`);
    }

    function refresh() {
        setDeveloperGames((prev) => {
            const otherGames: gameType[] = [];
            for (const game of prev) {
                if (game.id !== gameToBeDeleted!.id) {
                    otherGames.push(game);
                }
            }

            return otherGames;
        });
    }

    async function deleteGame(id: number) {
        await fetch(`http://localhost:8000/games/${id}/`, { method: 'DELETE' });
        closeGameDeletionPopup();
        refresh();
        setGameDeletedPopupOpen(true);
    }

    function closeGameDeletionPopup() {
        setGameToBeDeleted(null);
        setDeletePopupOpen(false);
    }

    function openGameDeletionPopup(id: number, name: string) {
        setGameToBeDeleted({ id: id, name: name });
        setDeletePopupOpen(true);
    }

    function openGame(id: number) {
        navigate(`/games/${id}`);
    }

    function hasGames(list: gameType[]): boolean {
        return list.length > 0;
    }

    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Developer Games Page</h1>
            <div className="px-40 mt-20 text-gray-300 text-xl w-max">
                <h2 className="text-4xl font-bold">{developer?.developer_name}</h2>
                <p className="mt-2"><b>Established: </b>{developer?.established_at}</p>
                <p className=""><b>Country: </b>{developer?.country_established}</p>
                <hr className="mb-3 mt-5" />
                <p className="w-[50vw]">{developer?.description}</p>
                <hr className="mb-3 mt-5" />
            </div>
            <div className="w-max ml-40 mt-10">
                <div className="flex flex-row justify-center">
                    <p className="text-gray-300 text-xl font-bold py-1 my-3">Games</p>
                    <div className="flex flex-row border font-bold text-gray-300 bg-black/60 rounded-md px-4 py-1 w-max items-center my-3 mr-0 ml-auto cursor-pointer" onClick={openAddGamePage}>
                        <p className="align-middle inline-block font-mono text-lg">Add game</p>
                        <PlusCircleIcon className="cursor-pointer h-7 ml-1 text-green-200" />
                    </div>
                </div>
                <table className="border-collapse text-gray-300 text-lg m-auto font-mono min-w-[1100px]">
                    <thead>
                        <tr className="bg-black/40">
                            <th className="border px-2 py-1 font-bold">Steam ID</th>
                            <th className="border px-2 py-1 font-bold">Name</th>
                            <th className="border px-2 py-1 font-bold">Release Date</th>
                            <th className="border px-2 py-1 font-bold">Price</th>
                            <th className="border px-2 py-1 font-bold">Visible to Client</th>
                            <th className="border px-2 py-1 font-bold">Edit</th>
                            <th className="border px-2 py-1 font-bold">Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {hasGames(developerGames) && developerGames.map((game) => (
                            <tr key={game.id}>
                                <td className="border px-2 py-1">{game.steam_id}</td>
                                <td onClick={() => openGame(game.id)} className="border px-2 py-1"><span className="text-purple-300 hover:text-purple-200 cursor-pointer">{game.name}</span></td>
                                <td className="border px-2 py-1">{game.release_date}</td>
                                <td className="border px-2 py-1">{game.price}</td>
                                <td className="border px-2 py-1 text-center">{game.client_visibility ? <CheckIcon className="h-8 block m-auto text-green-200" /> : <XMarkIcon className="h-10 block m-auto text-red-300" />}</td>
                                <td className="border px-2 py-1"><PencilSquareIcon className="h-8 cursor-pointer m-auto text-purple-300" onClick={() => openGameEditPage(game.id)} /></td>
                                <td className="border px-2 py-1"><TrashIcon className="h-8 cursor-pointer m-auto text-red-400" onClick={() => openGameDeletionPopup(game.id, game.name)} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {hasGames(developerGames) === false && <p>Developer has no games.</p>}
                <Dialog open={deletePopupOpen} onClose={closeGameDeletionPopup}>
                    <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-1">
                        <DialogPanel className="w-lg space-y-4 border bg-gray-400 p-12">
                            <DialogTitle className="font-bold text-xl">Delete game</DialogTitle>
                            <Description>Are you sure you want to delete <b>{gameToBeDeleted?.name}</b>? This action cannot be reversed.</Description>
                            <div className="flex flex-row justify-evenly mt-2">
                                <button onClick={() => deleteGame(gameToBeDeleted!.id)} className="px-3 py-1 border bg-red-300 rounded-md cursor-pointer">Delete</button>
                                <button data-autofocus onClick={closeGameDeletionPopup} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer">Cancel</button>
                            </div>
                        </DialogPanel>
                    </div>
                </Dialog>
                <Dialog open={gameDeletedPopupOpen} onClose={() => setGameDeletedPopupOpen(false)}>
                    <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
                        <DialogPanel className="w-lg space-y-4 border bg-gray-400 p-12 flex items-center flex-col">
                            <DialogTitle className="font-bold">Game Deleted</DialogTitle>
                            <button data-autofocus onClick={() => setGameDeletedPopupOpen(false)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4">Close</button>
                        </DialogPanel>
                    </div>
                </Dialog>
            </div>
        </>
    );
}

export default DeveloperGamesPage;