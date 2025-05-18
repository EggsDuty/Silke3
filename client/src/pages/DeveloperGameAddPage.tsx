import { useForm } from "react-hook-form";
import { gameSchema, gameType } from "../components/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { z } from "zod";
import { DjangoBackend } from "../components/api/axios";

const gameCreateSchema = gameSchema.omit({ id: true })
type gameCreateType = z.infer<typeof gameCreateSchema>;
interface genre {
	'id': number,
	'name': string
}
const defaultValues: gameCreateType = {
    name: '',
    description: '',
    release_date: '',
    price: 0,
    client_visibility: false
  };

function DeveloperGameAddPage() {
	const [allGenres, setAllGenres] = useState<genre[]>([]);
	const [chosenGenres, setChosenGenres] = useState<number[]>([]);
	const [option, setOption] = useState<"steam" | "manual" | null>(null);
	const [steamCode, setSteamCode] = useState<string>("");
	const [error, setError] = useState<string>("");
	const [createdPopupOpen, setCreatedPopupOpen] = useState(false);

	useEffect(() => {
		DjangoBackend.get('genres/').then((genres) => {
			setAllGenres(genres.data)
		})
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

	const { register, getValues, reset, formState: { errors, isSubmitting } } = useForm<gameCreateType>({
		mode: 'onChange',
		resolver: zodResolver(gameCreateSchema),
		defaultValues
	});

	function selectSteamCodeOption() {
		setOption("steam")
	}

	function selectManualAddOption() {
		setOption("manual")
	}

	async function addGame(e?: React.FormEvent<HTMLFormElement>) {
		if (e) e.preventDefault()
		let data
		if (option == "manual") data = structuredClone(getValues())
		if (option == "steam") data = steamCode
		if (data === undefined) return;

		const areMandatoryFieldsFilled = await DjangoBackend.post('developer/game/fieldValidation/', {
			validation_type: option,
			data: data
		})
		if (!areMandatoryFieldsFilled.data.valid) {
			if (option == "manual") setError("Name and release date fields are mandatory")
			if (option == "steam") setError("Code field empty")
			return
		}

		const areInputLengthValid = await DjangoBackend.post('developer/game/inputLengthValidation/', {
			validation_type: option,
			data: data
		})
		if (!areInputLengthValid.data.valid) {
			if (option == "manual") setError("Inputs too long")
			if (option == "steam") setError("Code too long")
			return
		}
		setError("")
		

		if (option == "manual") {
			const gameToBeSaved = {...(data as gameType)}
			if (!gameToBeSaved["price"]) {
				gameToBeSaved["price"] = 0
			}

			if (chosenGenres.length !== 0) {
				gameToBeSaved["genre_ids"] = chosenGenres
			}

			if (gameToBeSaved.system_requirements) {
				for (const key of Object.keys(gameToBeSaved.system_requirements) as Array<keyof typeof gameToBeSaved.system_requirements>) {
					const val = gameToBeSaved.system_requirements[key];
					if (val === "" || val == null || val === undefined) {
						delete gameToBeSaved.system_requirements[key];
					}
				}

				if (Object.keys(gameToBeSaved.system_requirements).length === 0) {
					delete gameToBeSaved.system_requirements;
				}
			}
			
			console.log(gameToBeSaved)
			await DjangoBackend.post('/games/', gameToBeSaved)
			setChosenGenres([])
			reset()
			setCreatedPopupOpen(true)
		}
		else if (option == "steam") {
			const gameToBeSaved = await DjangoBackend.get(`steam/game/${data}/`, {
				validateStatus: status => (status >= 200 && status < 300) || status === 404
			})
			if (!checkIfSteamReplyIsValid(gameToBeSaved.status)) return

			console.log(gameToBeSaved.data)
			await DjangoBackend.post('/games/', gameToBeSaved.data)
			setSteamCode("")
			setCreatedPopupOpen(true)
		}
	}

	function checkIfSteamReplyIsValid(status: number): boolean {
		if (status !== 200) {
			setError("Could not retrieve game. Please check if the steam code is valid")
			return false
		}
		return true
	}

	return (
		<>
			<h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Developer Game Create Page</h1>
			{!option &&
				<div className="flex flex-col items-center text-gray-300 mt-10">
					<h2>Choose how you would like to add a game:</h2>
					<div className="flex flex-row space-x-8 mt-6">
						<button onClick={selectSteamCodeOption} className="bg-gray-700/80 hover:bg-gray-800/60 px-3 py-1 border cursor-pointer w-max rounded-md">Steam code</button>
						<button onClick={selectManualAddOption} className="bg-gray-700/30 hover:bg-gray-800/30 px-3 py-1 border cursor-pointer w-max rounded-md">Manual add</button>
					</div>
				</div>
			}

			{option === "manual" &&
				<>
					<form onSubmit={(e) => addGame(e)} id="create-game-form" className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20 mb-20">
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
								<p className="text-red-700">{`${errors.name.message}`}</p>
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
							<p className="text-red-700">{`${errors.description.message}`}</p>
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
							<p className="text-red-700">{`${errors.price.message}`}</p>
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
							<p className="text-red-700">{`${errors.client_visibility.message}`}</p>
						)}

						<div className="flex flex-col space-y-2">
							<div className="flex flex-wrap mb-6">
								{
									allGenres?.map((_genre) => (
										<div key={_genre.id} className="flex flex-row justify-center items-center border m-1 h-[32px] p-2 rounded-lg bg-black bg-opacity-60 text-sm border-gray-500 has-[:checked]:border-violet-500">
											<h1>{_genre.name}</h1>
											<input onChange={(e) => handleChosenGenres(e.target.checked, _genre.id)} type="checkbox" className="ml-2 mt-[1px]"></input>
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

						{errors.steam_id && (
							<p className="text-red-700">{`${errors.steam_id.message}`}</p>
						)}

						<button disabled={isSubmitting} className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Create</button>
						{error &&
							<p className="text-red-700">{error}</p>
						}
					</form>
				</>
			}

			{option === "steam" &&
				<div className="flex flex-col space-y-3 text-gray-300 text-lg m-auto w-[390px] pl-10 font-mono font-bold mt-20">
						<label>Steam code of a game:</label>
						<input onChange={(e) => setSteamCode(e.target.value)} value={steamCode} type="text" placeholder="steam code"className="border p-1 bg-black/50 rounded-sm"></input>
						<button onClick={() => addGame()} className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 ml-2 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md">Save</button>
						{error &&
							<p className="text-red-700">{error}</p>
						}
				</div>
			}

			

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