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

  async function getGame() {
    const response = await fetch(`http://localhost:8000/developer/games/${id}`);
    if (response.ok) {
      const json = await response.json();
      const game = gameSchema.parse(json);
      reset(game);
    }
  }

  useEffect(() => {
    getGame();
  }, []);

  async function onSubmit(game: gameType) {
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

        <div className="flex flex-col space-y-2">
          <label>Release Date</label>
          <input
            {...register("release_date")}
            type="date"
            className="border bg-white p-1"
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

        <div className="flex flex-col space-y-2">
          <label>Steam ID</label>
          <input
            {...register("steam_id")}
            type="number"
            placeholder="123456"
            className="border bg-white p-1"
          >
          </input>
        </div>

        <button disabled={isSubmitting} className="bg-green-300 mt-3 px-2 py-1 text-xl border cursor-pointer text-center w-20 rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Save</button>
      </form>
      <Dialog open={updatedPopupOpen} onClose={() => setUpdatedPopupOpen(false)}>
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
          <DialogPanel className="max-w-lg space-y-4 border bg-white p-12">
            <DialogTitle className="font-bold">Game Updated</DialogTitle>
            <button onClick={() => setUpdatedPopupOpen(false)} className="px-2 py-1 border cursor-pointer mt-4">Close</button>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}

export default DeveloperGameEditPage;