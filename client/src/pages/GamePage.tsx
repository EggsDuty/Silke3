import { gameSchema, gameType, genresSchema, genreType, operatingSystemsSchema, operatingSystemType, steamGameSchema, steamGameType, systemRequirements, systemRequirementsType } from "../components/types";
import { useParams } from "react-router";
import { useEffect, useState } from "react";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import { DjangoBackend } from "../components/api/axios";
import { set } from "zod";
import PlayerRecommendationPopUp from "../components/PlayerRecommendationPopUp";

function GamePage() {
    const { id } = useParams();

    const [gameInfo, setGameInfo] = useState<gameType>();
    const [genres, setGenres] = useState<genreType[]>();
    const [systemRequirementInfo, setSystemRequirement] = useState<systemRequirementsType>();
    const [operatingSystem, setOperatingSystem] = useState<operatingSystemType[]>();
    const [developer, setDeveloper] = useState<string>()
    const [steamGame, setSteamGame] = useState<steamGameType>();
    const [image, setImage] = useState<string>("");
    const [success, setSuccess] = useState(true);
    const [showAddToCart, setShowAddToCart] = useState(false);
    const [message, setMessage] = useState("");

    const [isPlayerRecommendationPopUp, setIsPlayerRecommendationPopUp] = useState<boolean>(false);

    async function retrieveGameInfo() {
        await DjangoBackend.get(`/displayGames/${id}/`).then((res)=>{

            if(res.data.steam_game){
                const data = steamGameSchema.parse(res.data.steam_game);
                setSteamGame(data);
                if(data.image) setImage(data.image);
                if(res.data.developer){
                    setDeveloper(res.data.developer)
                }
                const genreData = genresSchema.parse(res.data.genres);
                setGenres(genreData)
            } else {
                if(res.data.genres){
                    const genreList = genresSchema.parse(res.data.genres);
                    setGenres(genreList);
                    const temp_game = res.data.game;
                    temp_game.genres = genreList;
                }
                
                if(res.data.game){
                    const game = gameSchema.parse(res.data.game);
                    setGameInfo(game);
                    if (game.image) {
                        setImage(game.image);
                    }
                }
                
                if(res.data.system_requirements){
                    const systemRequirementsInfo = systemRequirements.parse(res.data.system_requirements);
                    setSystemRequirement(systemRequirementsInfo);
                }
                
                if(res.data.operating_systems){
                    const operatingSystems = operatingSystemsSchema.parse(res.data.operating_systems);
                    setOperatingSystem(operatingSystems)
                }
                
                if(res.data.developer){
                    setDeveloper(res.data.developer)
                }
            }
            
        }).catch((err)=>{console.log(err);showRetrievalError();});
        
    }
    async function checkIfOwned() {
        await DjangoBackend.get(`/games/isOwned/${id}`).then((res)=>{
            setShowAddToCart(!res.data.is_owned)
        })
    }

    useEffect(() => {
        retrieveGameInfo();
        checkIfOwned();
    }, []);

    function showRetrievalError() {
        setSuccess(false);
    }

    if (gameInfo === undefined && steamGame === undefined && success===true) {
        return;
    }

    async function addGameToCart() {
        const response = await DjangoBackend.post(`/games/addToCart`, {gameid: id})
        console.log('ka gov', response)
        if (response.data.valid) {
            setMessage(response.data.message);
        }
    }

    function startPlayerRecommendationProcess() {
        setIsPlayerRecommendationPopUp(true)
    }

    return (
        <div className="text-gray-300 px-30">
            {success?
            (
                <>
                    <h1 className="text-4xl text-gray-300 font-bold mt-30">{steamGame?steamGame.name:gameInfo?.name}</h1>
                    <hr className="mb-5 mt-3" />
                    <div className="flex flex-row mt-3 space-x-5 h-52 items-center mx-auto w-[50vw]">
                        <img className="h-52 w-auto border" src={image!==""?image:"/placeholder.png"}></img>
                        <div className="flex flex-col space-y-3 h-full">
                            <p><b>Developer: </b>{developer??"Unknown"}</p>
                            <p><b>Release date: </b>{steamGame?steamGame.release_date:gameInfo?.release_date}</p>
                            <p><b>Price: </b>{steamGame?steamGame.price:gameInfo?.price} €</p>
                            
                                <p><b>Genres: </b>{genres && (`${genres[0].name}`)}{genres?.map((genre, idx) => idx!==0 && (`, ${genre.name}`))}</p>
                            
                        </div>
                        {showAddToCart ? <div className="flex flex-row items-center space-x-3 border-2 ml-auto mr-3 rounded-md px-5 py-2 h-15 cursor-pointer hover:text-white" onClick = {addGameToCart}>
                            <p className="">Add to Cart</p>
                            <ShoppingCartIcon className="h-10" />
                        </div>
                        :
                        <button onClick={startPlayerRecommendationProcess} className="border-2 rounded-md py-1 px-2 cursor-pointer hover:text-white">Recommend player</button>
                        }
                        {message && (
                            <p className="text-green-500">{`${message}`}</p>
                        )}
                    </div>
                    <hr className="mb-3 mt-5 w-[60vw] m-auto" />
                    <div className="mt-20 flex flex-row justify-between mx-auto w-[50vw]">
                        <div className="flex flex-col space-y-2">
                            <h3 className="font-bold text-xl text-center">Description</h3>
                            <p className="w-[30vw]">{steamGame?steamGame.description:gameInfo?.description}</p>
                        </div>

                        <div className="flex flex-col space-y-2">
                            <h3 className="text-xl font-bold text-center">Hardware Requirements</h3>
                            {!steamGame && <>
                            <p><b>OS: </b>{operatingSystem && operatingSystem.length>0 && (`${operatingSystem[0].name ?? "Unknown"} ${operatingSystem[0].version}`)}{operatingSystem?.map((os, idx) => idx!==0 && (`, ${os.name} ${os.version}`))}</p>
                            <p><b>Processor: </b>{systemRequirementInfo?.processor ?? "Unknown"}</p>
                            <p><b>RAM: </b>{systemRequirementInfo?.RAM ?? "Unknown"} GB</p>
                            <p><b>Graphics Card: </b>{systemRequirementInfo?.graphics_card ?? "Unknown"}</p>
                            <p><b>Disk Space: </b>{systemRequirementInfo?.storage ?? "Unknown"} GB</p>
                            <p><b>Disk type: </b>{systemRequirementInfo?.disk_type ?? "Unknown"}</p>
                            </>}
                            {steamGame && <div dangerouslySetInnerHTML={{ __html: steamGame?.requirements }} />}
                        </div>
                    </div>
                </>
            )
            :
            (
                <div className="font-bold border-3 border-red-700 text-red-700 bg-red-200 rounded-md px-4 py-1 my-3">
                    <p className="align-middle inline-block font-mono text-lg">Error fetching the game.</p>
                </div>
            )
            }

            {isPlayerRecommendationPopUp && id && <PlayerRecommendationPopUp gameID={id} gameName={gameInfo!.name} gameSteamID={gameInfo?.steam_id} popUpOpenSetter={setIsPlayerRecommendationPopUp} />}
            
        </div>
    );
}

export default GamePage;