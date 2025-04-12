import { useForm } from "react-hook-form";
import { gameSchema } from "../components/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { z } from "zod";

const gameCreateSchema = gameSchema.omit({ id: true })
type gameCreateType = z.infer<typeof gameCreateSchema>;

function DeveloperGameAddPage() {
    const [createdPopupOpen, setCreatedPopupOpen] = useState(false);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<gameCreateType>({
        resolver: zodResolver(gameCreateSchema)
    });

    async function onSubmit(game: gameCreateType) {
        console.log(game);
        await fetch(`http://localhost:8000/developer/games/create`, {
            headers: {
                'Content-Type': 'application/json'
            },
            method: 'POST',
            body: JSON.stringify(game)
        });

        setCreatedPopupOpen(true);
    }

    return (
        <>
            <h1>Developer game edit page</h1>
            <form className="flex flex-col space-y-4 bg-gray-300 m-auto mt-20 rounded-lg w-[50vw] p-5" onSubmit={handleSubmit(onSubmit)}>
                <div className="flex flex-col space-y-2">
                    <label>Name</label>
                    <input
                        {...register("name")}
                        type="text"
                        placeholder="Name"
                        className="border bg-white p-1"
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
                        className="border bg-white p-1"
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
                        className="border bg-white p-1"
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
                        className="border bg-white p-1"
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
                        className="border bg-white p-1"
                    >
                    </input>
                </div>
                {errors.steam_id && (
                    <p className="text-red-500">{`${errors.steam_id.message}`}</p>
                )}

                <button disabled={isSubmitting} className="bg-green-300 mt-3 px-2 py-1 text-xl border cursor-pointer text-center w-20 rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Create</button>
            </form>
            <Dialog open={createdPopupOpen} onClose={() => setCreatedPopupOpen(false)}>
                <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
                    <DialogPanel className="max-w-lg space-y-4 border bg-white p-12">
                        <DialogTitle className="font-bold">Game Created</DialogTitle>
                        <button onClick={() => setCreatedPopupOpen(false)} className="px-2 py-1 border cursor-pointer mt-4">Close</button>
                    </DialogPanel>
                </div>
            </Dialog>
        </>
    );
}

export default DeveloperGameAddPage;