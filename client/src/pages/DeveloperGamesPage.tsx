import { useEffect, useState } from "react";
import { gameSchema, gameType } from "../components/types";
import { z } from "zod";

import { PencilSquareIcon, TrashIcon, CheckIcon, XMarkIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import { Description, Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { useNavigate } from "react-router";

interface GameToBeDeleted {
    id: number,
    name: string
}

function DeveloperGamesPage() {
    const navigate = useNavigate();
    const [gameToBeDeleted, setGameToBeDeleted] = useState<GameToBeDeleted | null>();
    const [deletePopupOpen, setDeletePopupOpen] = useState(false);
    const [gameDeletedPopupOpen, setGameDeletedPopupOpen] = useState(false);
    const [developerGames, setDeveloperGames] = useState<gameType[]>([]);

    async function retrieveDeveloperGames() {
        const response = await fetch('http://localhost:8000/developer/games');
        if (response.ok) {
            const json = await response.json()

            const gottenGames = z.array(gameSchema).parse(json);
            setDeveloperGames(gottenGames);
        }
    }

    useEffect(() => {
        retrieveDeveloperGames();
    }, []);

    function openGameEditPage(id: number) {
        navigate(`/developer/games/${id}/edit`);
    }

    function openAddGamePage() {
        navigate('/developer/games/create');
    }

    async function deleteGame(id: number) {
        await fetch(`http://localhost:8000/developer/games/${id}/delete`, { method: 'DELETE' });
        close();
        setDeveloperGames((prev) => {
            const otherGames: gameType[] = [];
            for (const game of prev) {
                if (game.id !== gameToBeDeleted!.id) {
                    otherGames.push(game);
                }
            }

            return otherGames;
        })
        setGameDeletedPopupOpen(true);
    }

    function close() {
        setGameToBeDeleted(null);
        setDeletePopupOpen(false);
    }

    function open(id: number, name: string) {
        setGameToBeDeleted({ id: id, name: name });
        setDeletePopupOpen(true);
    }

    return (
        <>
            <h1>Developer Games Page</h1>
            <div className="w-max">
                <div className="flex flex-row border px-2 py-1 w-max justify-center items-center my-3 mr-0 ml-auto cursor-pointer" onClick={openAddGamePage}>
                    <p>Add game</p>
                    <PlusCircleIcon className="cursor-pointer h-7" />
                </div>
                <table className="border-collapse border">
                    <thead>
                        <tr>
                            <th className="border px-2 py-1">Steam ID</th>
                            <th className="border px-2 py-1">Name</th>
                            <th className="border px-2 py-1">Release Date</th>
                            <th className="border px-2 py-1">Price</th>
                            <th className="border px-2 py-1">Visible to Client</th>
                            <th className="border px-2 py-1">Edit</th>
                            <th className="border px-2 py-1">Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {developerGames.length > 0 && developerGames.map((game) => (
                            <tr key={game.id}>
                                <td className="border px-2 py-1">{game.steam_id}</td>
                                <td className="border px-2 py-1">{game.name}</td>
                                <td className="border px-2 py-1">{game.release_date}</td>
                                <td className="border px-2 py-1">{game.price}</td>
                                <td className="border px-2 py-1 text-center">{game.client_visibility ? <CheckIcon className="h-10 block m-auto" /> : <XMarkIcon className="h-10 block m-auto" />}</td>
                                <td className="border px-2 py-1"><PencilSquareIcon className="cursor-pointer" onClick={() => openGameEditPage(game.id)} /></td>
                                <td className="border px-2 py-1"><TrashIcon className="cursor-pointer" onClick={() => open(game.id, game.name)} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {developerGames.length === 0 && <p>Developer has no games.</p>}
                <Dialog open={deletePopupOpen} onClose={close}>
                    <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
                        <DialogPanel className="max-w-lg space-y-4 border bg-white p-12">
                            <DialogTitle className="font-bold">Delete game</DialogTitle>
                            <Description>Are you sure you want to delete <b>{gameToBeDeleted?.name}</b>? This action cannot be reversed.</Description>
                            <div className="flex flex-row items-center justify-evenly mt-2">
                                <button onClick={() => deleteGame(gameToBeDeleted!.id)} className="px-2 py-1 border bg-red-300 cursor-pointer">Delete</button>
                                <button onClick={close} className="px-2 py-1 border cursor-pointer">Cancel</button>
                            </div>
                        </DialogPanel>
                    </div>
                </Dialog>
                <Dialog open={gameDeletedPopupOpen} onClose={() => setGameDeletedPopupOpen(false)}>
                    <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
                        <DialogPanel className="max-w-lg space-y-4 border bg-white p-12">
                            <DialogTitle className="font-bold">Game Deleted</DialogTitle>
                            <button onClick={() => setGameDeletedPopupOpen(false)} className="px-2 py-1 border cursor-pointer mt-4">Close</button>
                        </DialogPanel>
                    </div>
                </Dialog>
            </div>
        </>
    );
}

export default DeveloperGamesPage;