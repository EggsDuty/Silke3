import { useNavigate } from "react-router";
import { useAuth } from "../components/api/AuthProvider";
import { useEffect } from "react";

function HomePage() {
    const navigate = useNavigate();

    const authProps = useAuth();

    function openDeveloperGames(id: number) {
        navigate(`/developers/${id}/games`);
    }

    useEffect(() => {
        if (authProps) {
            if (!authProps.loading) {
                console.log(authProps.user);
            }
        }
    }, [authProps!.loading]);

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