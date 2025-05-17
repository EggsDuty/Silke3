import { useForm } from "react-hook-form";
import { gameSchema } from "../components/types";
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

function DeveloperGameAddPage() {
	const [allGenres, setAllGenres] = useState<genre[]>([]);
	//const [allOperatingSystems, setAllOperatingSystems] = useState<operatingSystems[]>([]);
	const [chosenGenres, setChosenGenres] = useState<number[]>([]);
	const [option, setOption] = useState<"steam" | "manual" | null>(null);
	const [steamCode, setSteamCode] = useState<string>("");
	const [error, setError] = useState<string>("");
	const [createdPopupOpen, setCreatedPopupOpen] = useState(false);
	//const [priceInput, setPriceInput] = useState<number>(0.00);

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

	const { register, getValues, formState: { errors, isSubmitting } } = useForm<gameCreateType>({
		mode: 'onChange',
		resolver: zodResolver(gameCreateSchema)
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
		if (option == "manual") data = getValues()
		if (option == "steam") data = steamCode
	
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

		let gameToBeSaved;
		if (option == "steam") {
			DjangoBackend.get(`steam/game/${data}/`).then((game) => {
				console.log(game)
			})
		}

	}

	async function addSteamGame() {
		const areMandatoryFieldsFilled = await DjangoBackend.post('developer/game/fieldValidation/', {
			validation_type: "steam",
			code: steamCode
		})
		if (!areMandatoryFieldsFilled.data.valid) {
			setError("Code field empty")
			return
		}

		const areInputLengthValid = await DjangoBackend.post('developer/game/inputLengthValidation/', {
			validation_type: "steam",
			code: steamCode
		})
		if (!areInputLengthValid.data.valid) {
			setError("Code too long")
			return
		}
		setError("")

	}

	async function addManualGame(game: gameCreateType) {
		const areMandatoryFieldsFilled = await DjangoBackend.post('developer/game/fieldValidation/', {
			validation_type: "manual",
			game: game
		})
		if (!areMandatoryFieldsFilled.data.valid) {
			setError("Mandatory fields empty")
			return
		}

		const areInputLengthValid = await DjangoBackend.post('developer/game/inputLengthValidation/', {
			validation_type: "manual",
			game: game
		})
		if (!areInputLengthValid.data.valid) {
			setError("Some inputs are too long")
			return
		}
		setError("")

		await DjangoBackend.post('/games/', game);

		setCreatedPopupOpen(true);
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
					<form onSubmit={(e) => addGame(e)} className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20 mb-20">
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
						{errors.steam_id && (
							<p className="text-red-700">{`${errors.steam_id.message}`}</p>
						)}

						<button disabled={isSubmitting} className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Create</button>
					</form>
					{error &&
						<p className="text-red-700">{error}</p>
					}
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