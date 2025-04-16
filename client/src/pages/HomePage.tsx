import { useNavigate } from "react-router";

function HomePage() {
    const navigate = useNavigate();

    function openDeveloperGames(id: number) {
        navigate(`/developers/${id}/games`);
    }

    return (
        <>
            <h1>HomePage</h1>
            <a onClick={() => openDeveloperGames(1)} className="text-blue-700 cursor-pointer hover:underline">Gearbox Software</a>
            <a onClick={() => openDeveloperGames(2)} className="text-blue-700 cursor-pointer hover:underline">Team Cherry</a>
            <a onClick={() => openDeveloperGames(3)} className="text-blue-700 cursor-pointer hover:underline">Hopoo Games</a>
            <a onClick={() => openDeveloperGames(4)} className="text-blue-700 cursor-pointer hover:underline">Iron Gate</a>
            <a onClick={() => openDeveloperGames(5)} className="text-blue-700 cursor-pointer hover:underline">Re-Logic</a>
        </>
    );
}

export default HomePage;