import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { DjangoBackend } from "../components/api/axios";

interface Props {
	gameID: string,
	gameName: string,
	gameSteamID: number | null | undefined,
	popUpOpenSetter: React.Dispatch<React.SetStateAction<boolean>>
}

interface SteamGame {
	steam_code: number, 
	name: string, 
	playtime: number
}

interface Player {
	id: number,
	name: string,
	playtime: number,
	country: string,
	playtime_difference?: number
}

function PlayerRecommendationPopUp({gameID, gameName, gameSteamID, popUpOpenSetter}: Props) {
	const [popUpPage, setPopUpPage] = useState<number>(0)
	const [playtimeHours, setPlaytimeHours] = useState<number>(0)
	const [extraPlaytimeHours, setExtraPlaytimeHours] = useState<number | null>(null)
	const [clientSteamCode, setClientSteamCode] = useState<string | null>(null)
	const [clientSteamCountry, setClientSteamCountry] = useState<string | null>(null)
	const [clientMainCountry, setClientMainCountry] = useState<string>("")
	const [correspondingClientSteamOwnedGame, setCorrespondingClientSteamOwnedGame] = useState<SteamGame | null>(null)
	const [onlinePlayers, setOnlinePlayers] = useState<Player[] | null>(null)
	const [recommendedPlayers, setRecommendedPlayers] = useState<Player[]>([])

	useEffect(() => {
		handleClientInfo()
	}, []);

	async function handleClientInfo(){
		const playtimeHoursResponse = await DjangoBackend.get(`client/playtime/${gameID}/`)
		const playtimeHoursVariable = playtimeHoursResponse.data["playtime"]
		if (playtimeHoursVariable === null) popUpOpenSetter(false)
		setPlaytimeHours(playtimeHoursVariable)
		console.log("Playtime:",playtimeHoursVariable)

		const clientSteamCodeResponse = await DjangoBackend.get(`client/steamcode/`)
		const clientSteamCodeVariable = clientSteamCodeResponse.data["steam_code"]
		setClientSteamCode(clientSteamCodeVariable)
		console.log("Client steam code:",clientSteamCodeVariable)

		if (clientSteamCodeVariable) {
			getSteamInfo(clientSteamCodeVariable)
		}
		else {
			setPopUpPage(5)
		}
	}

	async function getSteamInfo(steamCode: string) {
		const clientSteamInfoResponse = await DjangoBackend.get(`steam/user/${steamCode}/`)
		const clientSteamCountryVariable = clientSteamInfoResponse.data["country"]
		const clientSteamOwnedGamesVariable: SteamGame[] = clientSteamInfoResponse.data["owned_games"]
		setClientSteamCountry(clientSteamCountryVariable)
		console.log("Steam country:",clientSteamCountryVariable,"Steam owned games:",clientSteamOwnedGamesVariable)

		if (!checkIfOwnedGamesExist(clientSteamOwnedGamesVariable)) setPopUpPage(1)
		else if (checkIfOwnedGamesContainCurrentGame(clientSteamOwnedGamesVariable)) setPopUpPage(2)
		else setPopUpPage(4)
	}

	function checkIfOwnedGamesExist(ownedGames: SteamGame[]): boolean {
		if (!ownedGames || ownedGames.length === 0) return false
		return true
	}

	function checkIfOwnedGamesContainCurrentGame(ownedGames: SteamGame[]): boolean {
		if (gameSteamID) {
			for (const ownedGame of ownedGames) {
				if (ownedGame["steam_code"] === gameSteamID) {
					setCorrespondingClientSteamOwnedGame(ownedGame)
					return true
				}	
			}
		}

		for (const ownedGame of ownedGames) {
			if (ownedGame["name"] === gameName) {
				setCorrespondingClientSteamOwnedGame(ownedGame)
				return true
			}
		}

		return false
	}

	function addSteamGameHours() {
		if (correspondingClientSteamOwnedGame !== null) {
			const newHours = playtimeHours + Math.round(correspondingClientSteamOwnedGame["playtime"]/60)
			setPlaytimeHours(newHours)
			console.log("Hours succesfully added:",newHours)
		}
		setPopUpPage(3)
	}

	function continuePlayerRecommendationProcess(nr: number) {
		setPopUpPage(nr)
	}

	function addWrittenHours(extraHours: number) {
		const newHours = playtimeHours + Math.round(extraHours)
		setPlaytimeHours(newHours)
		console.log("Extra hours succesfully added:",newHours)
		continuePlayerRecommendationProcess(7)
	}

	function reduceHoursBasedOnHiatusTime(percent: number){
		const newHours = reduceHoursPercent(percent)
		checkGameOnlinePlayers(newHours)
	}

	function reduceHoursPercent(percent: number) {
		const newHours = playtimeHours - Math.round(playtimeHours * percent / 100)
		setPlaytimeHours(newHours)
		console.log("Hours succesfully reduced:",newHours)
		return newHours
	}

	async function checkGameOnlinePlayers(newHours?: number) {
		const onlinePlayersInfoResponse = await DjangoBackend.get(`game/${gameID}/online/`)
		const onlinePlayersInfo: Player[] = onlinePlayersInfoResponse.data
		setOnlinePlayers(onlinePlayersInfo)
		console.log("Online players:",onlinePlayersInfo)
		if (onlinePlayersInfo.length === 0) setPopUpPage(8)
		else {
			const clientCountryResponse = await DjangoBackend.get(`user/country/`)
			let clientCountry = clientCountryResponse.data
			console.log("Client country:",clientCountry)
			if (!clientCountry) clientCountry = checkSteamCountry()
			setClientMainCountry(clientCountry)
			
			findPlayerRecommendation(onlinePlayersInfo, clientCountry, newHours)
		}
		
	}

	function checkSteamCountry() {
		if (clientSteamCountry) return clientSteamCountry
		return ""
	}

	function findPlayerRecommendation(players: Player[], country: string, newHours?: number) {
		const recommendedPlayers: Player[] = []
		let hours
		if (newHours) hours = newHours
		else hours = playtimeHours
		let playerCountryIndex = 0
		let playerPlaytimeIndex = 0
		while (recommendedPlayers.length < 3) {
			if(country) {
				if (playerCountryIndex < players.length){
					if (ifRecommendedPlayerWithClientCountry(players[playerCountryIndex], country)) {
						if (!recommendedPlayers.includes(players[playerCountryIndex]))
							recommendedPlayers.push(players[playerCountryIndex])
					}
					playerCountryIndex += 1
				}
				else if (playerPlaytimeIndex < players.length) {
					handlePlayerAndClientPlayTimeDifference(players[playerPlaytimeIndex], recommendedPlayers, hours)
					playerPlaytimeIndex += 1
				}
				else {
					setPopUpPage(9)
					console.log("Recommended players", recommendedPlayers)
					return
				}
			}
			else {
				if (playerPlaytimeIndex < players.length) {
					handlePlayerAndClientPlayTimeDifference(players[playerPlaytimeIndex], recommendedPlayers, hours)
					playerPlaytimeIndex += 1
				}
				else {
					setPopUpPage(9)
					console.log("Recommended players", recommendedPlayers)
					return
				}
			}
		}

		for (const recommendedPlayer of recommendedPlayers) {
			if (recommendedPlayer["playtime_difference"] === undefined) 
				recommendedPlayer["playtime_difference"] = calculateTimeDifference(recommendedPlayer["playtime"], hours)
		}
		console.log("Recommended players", recommendedPlayers)
		sortRecommendedPlayersAscendingByPlayTimeDifference(recommendedPlayers)
		setRecommendedPlayers(recommendedPlayers)
		continuePlayerRecommendationProcess(10)
	}

	function ifRecommendedPlayerWithClientCountry(player: Player, country: string): boolean {
		if (player["country"] === country) return true
		return false
	}

	function handlePlayerAndClientPlayTimeDifference(player: Player, recommendedPlayers: Player[], hours: number) {
		const valid_playtime_difference = calculatePlayerAndClientPlayTimeDifference(player, hours)
		if (valid_playtime_difference !== undefined) {
			if (!recommendedPlayers.includes(player)) {
				player["playtime_difference"] = valid_playtime_difference
				recommendedPlayers.push(player)
			}
		}
	}

	function calculatePlayerAndClientPlayTimeDifference(player: Player, hours: number) {
		const playerPlaytime = player["playtime"]
		if (hours <= 100) {
			return calculateTimeDifference(playerPlaytime, hours, 10)
		}
		else if (hours > 100 && hours < 200) {
			return calculateTimeDifference(playerPlaytime, hours, 20)
		}
		else {
			return calculateTimeDifference(playerPlaytime, hours, 10, true)
		}
	}

	function calculateTimeDifference(playerPlaytime: number, hours: number, setDifference?: number, percentageCalculation?: boolean) {
		const playtime_difference = Math.abs(playerPlaytime-hours)
		if (!percentageCalculation && setDifference) {
			if (playtime_difference <= setDifference) return playtime_difference
		}
		else if (setDifference) {
			if (playtime_difference <= (hours * setDifference / 100)) return playtime_difference
		}
		else {
			return playtime_difference
		}
		return undefined
	}

	function sortRecommendedPlayersAscendingByPlayTimeDifference(players: Player[]) {
		players.sort((a,b) => a.playtime_difference! - b.playtime_difference!)
	}

	function deleteAlreadyShownRecommendedPlayers() {
		const fixedOnlinePlayers = []
		for (const onlinePlayer of onlinePlayers!) {
			let flag = true
			for (const recommendedPlayer of recommendedPlayers) {
				if (recommendedPlayer["id"] === onlinePlayer["id"]){
					flag = false
					break
				}
			}
			if (flag) fixedOnlinePlayers.push(onlinePlayer)
		}
		setOnlinePlayers(fixedOnlinePlayers)
		findPlayerRecommendation(fixedOnlinePlayers, clientMainCountry)
	}

	function setClientWantsRecommendationsFalse() {
		popUpOpenSetter(false)
	}

	return (
		<>
			<Dialog open={true} onClose={() => popUpOpenSetter(false)}>
				<div className="fixed inset-0 flex w-screen items-center justify-center p-4 z-10 text-center">
					{popUpPage === 1 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Could not retrieve your Steam account games. Make sure your profile is not private</DialogTitle>
							<button data-autofocus onClick={() => continuePlayerRecommendationProcess(6)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Continue</button>
						</DialogPanel>
					}
					{popUpPage === 2 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Is this the same game as this Steam game?:</DialogTitle>
							<p>{correspondingClientSteamOwnedGame!["name"]}</p>
							<div className="flex flex-row space-x-8">
								<button data-autofocus onClick={() => addSteamGameHours()} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Yes</button>
								<button data-autofocus onClick={() => continuePlayerRecommendationProcess(6)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">No</button>
							</div>
						</DialogPanel>
					}
					{popUpPage === 3 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Hours succesfully added!</DialogTitle>
							<button data-autofocus onClick={() => continuePlayerRecommendationProcess(6)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Continue</button>
						</DialogPanel>
					}
					{popUpPage === 4 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Could not find game in your owned Steam games</DialogTitle>
							<button data-autofocus onClick={() => continuePlayerRecommendationProcess(6)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Continue</button>
						</DialogPanel>
					}
					{popUpPage === 5 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Would you like to share your Steam code to check your Steam game statistics?</DialogTitle>
							<input onChange={(e) => setClientSteamCode(e.target.value)} value={clientSteamCode || ""} className="border p-1 bg-black/50 rounded-sm"></input>
							<div className="flex flex-row space-x-8">
								<button data-autofocus onClick={() => getSteamInfo(clientSteamCode!)} className={`px-3 py-1 border rounded-md mt-4  ${!clientSteamCode ? "bg-gray-600 cursor-not-allowed disabled" : "bg-gray-500 cursor-pointer hover:bg-gray-600"}`} disabled={!clientSteamCode}>Check Steam</button>
								<button data-autofocus onClick={() => continuePlayerRecommendationProcess(6)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Skip</button>
							</div>
						</DialogPanel>
					}
					{popUpPage === 6 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Please fill in extra hours if you have played this game using other platforms</DialogTitle>
							<input onChange={(e) => setExtraPlaytimeHours(Number(e.target.value))} value={extraPlaytimeHours || ""} className="border p-1 bg-black/50 rounded-sm" type="number" step="1" min="0"></input>
							<div className="flex flex-row space-x-8">
								<button data-autofocus onClick={() => addWrittenHours(extraPlaytimeHours!)} className={`px-3 py-1 border rounded-md mt-4 ${!extraPlaytimeHours ? "bg-gray-600 cursor-not-allowed disabled" : "bg-gray-500 cursor-pointer hover:bg-gray-600"}`} disabled={!extraPlaytimeHours}>Add hours</button>
								<button data-autofocus onClick={() => continuePlayerRecommendationProcess(7)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Skip</button>
							</div>
						</DialogPanel>
					}
					{popUpPage === 7 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">When's the last time you've played the game?</DialogTitle>
							<div className="flex flex-row space-x-8">
								<button data-autofocus onClick={() => checkGameOnlinePlayers()} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">a few days ago or less</button>
								<button data-autofocus onClick={() => checkGameOnlinePlayers()} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">a few weeks ago</button>
							</div>
							<div className="flex flex-row space-x-8">
								<button data-autofocus onClick={() => reduceHoursBasedOnHiatusTime(20)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">a few months ago</button>
								<button data-autofocus onClick={() => reduceHoursBasedOnHiatusTime(30)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">more than half a year ago</button>
							</div>
							<button data-autofocus onClick={() => reduceHoursBasedOnHiatusTime(60)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">more than a year ago</button>
						</DialogPanel>
					}
					{popUpPage === 8 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Online players not found</DialogTitle>
							<button data-autofocus onClick={() => popUpOpenSetter(false)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Close</button>
						</DialogPanel>
					}
					{popUpPage === 9 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">No player recommendations exist</DialogTitle>
							<button data-autofocus onClick={() => popUpOpenSetter(false)} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Close</button>
						</DialogPanel>
					}
					{popUpPage === 10 &&
						<DialogPanel className="w-lg space-y-4 border-2 bg-gray-400 p-12 flex items-center flex-col rounded-lg">
							<DialogTitle className="font-bold">Your player recommendations:</DialogTitle>
							<table className="table-auto w-full text-left border-collapse ml-6">
								<thead>
									<tr>
										<th className="px-2">ID</th>
										<th className="px-2">Username</th>
										<th className="px-2">Country</th>
										<th className="px-2">Playtime</th>
									</tr>
								</thead>
								<tbody>
									{recommendedPlayers.map((_recommendedPlayer) =>
										<tr key={_recommendedPlayer.id}>
											<td className="px-2">{_recommendedPlayer.id}</td>
											<td className="px-2">{_recommendedPlayer.name}</td>
											<td className="px-2">{_recommendedPlayer.country ? _recommendedPlayer.country : "-"}</td>
											<td className="px-2">{_recommendedPlayer.playtime}h</td>
										</tr>
									)}
								</tbody>
							</table>
							<div className="flex flex-row space-x-8">
								<button data-autofocus onClick={() => deleteAlreadyShownRecommendedPlayers()} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">More</button>
								<button data-autofocus onClick={() => setClientWantsRecommendationsFalse()} className="px-3 py-1 border bg-gray-500 rounded-md cursor-pointer mt-4 hover:bg-gray-600">Close</button>
							</div>
						</DialogPanel>
					}
				</div>
			</Dialog>
		</>
	);
}

export default PlayerRecommendationPopUp;