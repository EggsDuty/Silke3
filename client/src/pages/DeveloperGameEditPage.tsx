import { useForm } from "react-hook-form";
import { gameSchema, gameType } from "../components/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

function DeveloperGameEditPage() {
  const { id } = useParams();

  const [updatedPopupOpen, setUpdatedPopupOpen] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<gameType>({
    resolver: zodResolver(gameSchema)
  });

  async function retrieveAllGameInfo() {
    const response = await fetch(`http://localhost:8000/developer/games/${id}`);
    if (response.ok) {
      const json = await response.json();
      const game = gameSchema.parse(json);
      reset(game);
    }
  }

  useEffect(() => {
    retrieveAllGameInfo();
  }, []);

  async function saveEditedGameInfo(game: gameType) {
    await fetch(`http://localhost:8000/developer/games/${id}/update`, {
      headers: {
        'Content-Type': 'application/json'
      },
      method: 'PUT',
      body: JSON.stringify(game)
    });

    setUpdatedPopupOpen(true);
  }

  return (
    <>
      <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Developer Game Edit Page</h1>
      <form className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20" onSubmit={handleSubmit(saveEditedGameInfo)}>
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

        <div className="flex flex-col space-y-2">
          <label>Release Date</label>
          <input
            {...register("release_date")}
            type="date"
            className="border p-1 bg-black/50 rounded-sm"
          >
          </input>
        </div>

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

        <div className="flex flex-col space-y-2">
          <label>Steam ID</label>
          <input
            {...register("steam_id")}
            type="number"
            placeholder="123456"
            className="border p-1 bg-black/50 rounded-sm"
          >
          </input>
        </div>

        <button disabled={isSubmitting} className="bg-emerald-800/80 hover:bg-emerald-800/60 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-20 rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Save</button>
      </form>
      <Dialog open={updatedPopupOpen} onClose={() => setUpdatedPopupOpen(false)}>
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
          <DialogPanel className="w-lg space-y-4 border bg-gray-400 p-12 flex items-center flex-col">
            <DialogTitle className="font-bold">Game Updated</DialogTitle>
            <button onClick={() => setUpdatedPopupOpen(false)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4">Close</button>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}

export default DeveloperGameEditPage;