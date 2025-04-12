import { useNavigate } from "react-router";

function HomePage() {
    const navigate = useNavigate();

    function openGamesPage() {
        navigate('/developer/games');
    }

    return (
        <>
            <h1>HomePage</h1>
            <a onClick={openGamesPage} className="text-blue-700 cursor-pointer hover:underline">developer games</a>
        </>
    );
}

export default HomePage;