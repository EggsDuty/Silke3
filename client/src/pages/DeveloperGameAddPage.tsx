import { useForm } from "react-hook-form";
import { gameSchema } from "../components/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { z } from "zod";
import { useParams } from "react-router";

const gameCreateSchema = gameSchema.omit({ id: true })
type gameCreateType = z.infer<typeof gameCreateSchema>;

function DeveloperGameAddPage() {
    const { developerId } = useParams();

    const [createdPopupOpen, setCreatedPopupOpen] = useState(false);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<gameCreateType>({
        mode: 'onChange',
        resolver: zodResolver(gameCreateSchema)
    });

    async function addGame(game: gameCreateType) {
        console.log(game);
        await fetch(`http://localhost:8000/games/`, {
            headers: {
                'Content-Type': 'application/json'
            },
            method: 'POST',
            body: JSON.stringify({ ...game, developer: developerId })
        });

        setCreatedPopupOpen(true);
    }

    return (
        <>
            <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Developer Game Create Page</h1>
            <form className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20" onSubmit={handleSubmit(addGame)}>
                <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
                    <label>Name</label>
                    <input
                        {...register("name")}
                        type="text"
                        placeholder="Name"
                        className="border p-1 bg-black/50 rounded-sm"
                    >
                    </input>
                    {errors.name && (
                        <p className="text-red-500">{`${errors.name.message}`}</p>
                    )}
                </div>

                <div className="flex flex-col space-y-2">
                    <label>Description</label>
                    <textarea
                        {...register("description")}
                        placeholder="This game..."
                        className="border p-1 bg-black/50 rounded-sm"
                    >
                    </textarea>
                </div>
                {errors.description && (
                    <p className="text-red-500">{`${errors.description.message}`}</p>
                )}

                <div className="flex flex-col space-y-2">
                    <label>Release Date</label>
                    <input
                        {...register("release_date")}
                        type="date"
                        className="border p-1 bg-black/50 rounded-sm"
                    >
                    </input>
                </div>
                {errors.release_date && (
                    <p className="text-red-500">{`${errors.release_date.message}`}</p>
                )}

                <div className="flex flex-col space-y-2">
                    <label>Price</label>
                    <input
                        {...register("price")}
                        type="number"
                        placeholder="0.00"
                        step={0.01}
                        className="border p-1 bg-black/50 rounded-sm"
                    >
                    </input>
                </div>
                {errors.price && (
                    <p className="text-red-500">{`${errors.price.message}`}</p>
                )}

                <div className="flex flex-col space-y-2">
                    <label>Visible to Client</label>
                    <input
                        {...register("client_visibility")}
                        type="checkbox"
                        className="border bg-white mr-auto"
                    >
                    </input>
                </div>
                {errors.client_visibility && (
                    <p className="text-red-500">{`${errors.client_visibility.message}`}</p>
                )}

                <div className="flex flex-col space-y-2">
                    <label>Steam ID</label>
                    <input
                        {...register("steam_id", {
                            setValueAs: (v) => v === "" ? undefined : parseInt(v, 10),
                        })}
                        type="number"
                        placeholder="123456"
                        className="border p-1 bg-black/50 rounded-sm"
                    >
                    </input>
                </div>
                {errors.steam_id && (
                    <p className="text-red-500">{`${errors.steam_id.message}`}</p>
                )}

                <button disabled={isSubmitting} className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Create</button>
            </form>
            <Dialog open={createdPopupOpen} onClose={() => setCreatedPopupOpen(false)}>
                <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
                    <DialogPanel className="w-lg space-y-4 border bg-gray-400 p-12 flex items-center flex-col">
                        <DialogTitle className="font-bold">Game Created</DialogTitle>
                        <button data-autofocus onClick={() => setCreatedPopupOpen(false)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4">Close</button>
                    </DialogPanel>
                </div>
            </Dialog>
        </>
    );
}

export default DeveloperGameAddPage;