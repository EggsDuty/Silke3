import { useForm } from "react-hook-form";
import { gameSchema, gameType } from "../components/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { DjangoBackend } from "../components/api/axios";

interface genre {
	'id': number,
	'name': string
}

function DeveloperGameEditPage() {
  const { id } = useParams();

  const [allGenres, setAllGenres] = useState<genre[]>([]);
  const [chosenGenres, setChosenGenres] = useState<number[]>([]);
  const [error, setError] = useState<string>("");
  const [updatedPopupOpen, setUpdatedPopupOpen] = useState(false);

  const { register, getValues, formState: { errors, isSubmitting }, reset } = useForm<gameType>({
    mode: 'onChange',
    resolver: zodResolver(gameSchema)
  });

  async function retrieveAllGameInfo() {
    const response = await DjangoBackend(`/games/${id}/`);
    const parsedGame = response.data
    parsedGame["genre_ids"] = parsedGame["genres"]
    setChosenGenres([...parsedGame["genre_ids"]])
    parsedGame["genres"] = []
    if (parsedGame["system_requirements"]) {
      for (const key of Object.keys(parsedGame.system_requirements) as Array<keyof typeof parsedGame.system_requirements>) {
        const val = parsedGame.system_requirements[key];
        if (val === "" || val == null || val === undefined) {
          delete parsedGame.system_requirements[key];
        }
      }
    }
    else {
      delete parsedGame["system_requirements"]
    }

    const game = gameSchema.parse(parsedGame);
    reset(game);
  }

  useEffect(() => {
    DjangoBackend.get('genres/').then((genres) => {
			setAllGenres(genres.data)
		})
    retrieveAllGameInfo();
  }, []);

  function handleChosenGenres(add: boolean, genreID: number) {
		if (add) {
			setChosenGenres([...chosenGenres, genreID]);
		}
		else {
			let tempchosenGenres: number[] = [];
			for(const _genreID of chosenGenres) {
				if (_genreID !== genreID) {
					tempchosenGenres.push(_genreID)
				}
			}
			setChosenGenres([...tempchosenGenres]);
		}
	}

  async function saveEditedGameInfo(e: React.FormEvent<HTMLFormElement>) {
    //console.log("saveEditedGameInfo:",getValues())
    e.preventDefault()
    const game = structuredClone(getValues())
    const areMandatoryFieldsFilled = await DjangoBackend.post('developer/game/fieldValidation/', {
      validation_type: "manual",
      data: game
    })
    if (!areMandatoryFieldsFilled.data.valid) {
      setError("Name and release date fields are mandatory")
      return
    }

    const areInputLengthValid = await DjangoBackend.post('developer/game/inputLengthValidation/', {
      validation_type: "manual",
      data: game
    })
    if (!areInputLengthValid.data.valid) {
      setError("Inputs too long")
      return
    }
    setError("")

    
    const gameToBeSaved = {...(game as gameType)}
    if (!gameToBeSaved["price"]) {
      gameToBeSaved["price"] = 0
    }

    if (chosenGenres.length !== 0) {
      gameToBeSaved["genre_ids"] = [...chosenGenres]
    }

    if (gameToBeSaved.system_requirements) {
      for (const key of Object.keys(gameToBeSaved.system_requirements) as Array<keyof typeof gameToBeSaved.system_requirements>) {
        const val = gameToBeSaved.system_requirements[key];
        if (!val) {
          delete gameToBeSaved.system_requirements[key];
        }
      }

      if (Object.keys(gameToBeSaved.system_requirements).length === 0) {
        delete gameToBeSaved.system_requirements;
      }
    }
    
    console.log(gameToBeSaved)
    await DjangoBackend.put(`/games/${id}/`, gameToBeSaved);
    setUpdatedPopupOpen(true);
  }

  return (
    <>
      <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Developer Game Edit Page</h1>
      <form className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold my-20" onSubmit={(e) => saveEditedGameInfo(e)}>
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
        {errors.release_date && (
          <p className="text-red-700">{`${errors.release_date.message}`}</p>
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

        <div className="flex flex-col space-y-2">
          <div className="flex flex-wrap mb-6">
            {
              allGenres?.map((_genre) => (
                <div key={_genre.id} className="flex flex-row justify-center items-center border m-1 h-[32px] p-2 rounded-lg bg-black bg-opacity-60 text-sm border-gray-500 has-[:checked]:border-violet-500">
                  <h1>{_genre.name}</h1>
                  <input onChange={(e) => handleChosenGenres(e.target.checked, _genre.id)} type="checkbox" className="ml-2 mt-[1px]" checked={chosenGenres.includes(_genre.id)}></input>
                </div>
              ))
            }
          </div>
        </div>

        <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
          <label>Processor</label>
          <input
            {...register("system_requirements.processor")}
            type="text"
            placeholder="Processor"
            className="border p-1 bg-black/50 rounded-sm"
          >
          </input>
        </div>

        <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
          <label>RAM</label>
          <input
            {...register("system_requirements.RAM")}
            type="number"
            placeholder="0"
            step={1}
            className="border p-1 bg-black/50 rounded-sm"
          >
          </input>
        </div>

        <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
          <label>Graphics card</label>
          <input
            {...register("system_requirements.graphics_card")}
            type="text"
            placeholder="Graphics card"
            className="border p-1 bg-black/50 rounded-sm"
          >
          </input>
        </div>

        <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
          <label>Storage</label>
          <input
            {...register("system_requirements.storage")}
            type="number"
            placeholder="0"
            step={1}
            className="border p-1 bg-black/50 rounded-sm"
          >
          </input>
        </div>

        <input
          {...register("id")}
          type="hidden"
          value={id}
        >
        </input>

        <button disabled={isSubmitting} className="bg-emerald-800/80 hover:bg-emerald-800/60 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-20 rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Save</button>
        {error &&
          <p className="text-red-700">{error}</p>
        }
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