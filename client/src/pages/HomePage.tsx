import { useNavigate } from "react-router";

function HomePage() {
    const navigate = useNavigate();

    function openDeveloperGames() {
        navigate('/developer/games');
    }

    return (
        <>
            <h1>HomePage</h1>
            <a onClick={openDeveloperGames} className="text-blue-700 cursor-pointer hover:underline">developer games</a>
        </>
    );
}

export default HomePage;