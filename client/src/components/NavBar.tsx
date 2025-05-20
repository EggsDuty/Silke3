import { useNavigate } from "react-router";
import { logout } from "./api/axios";

function NavBar() {
    const navigate = useNavigate();

    async function handleLogout() {
        const success = await logout();
        if (success) {
            navigate('/login');
        }
    }

    function openGamesPage() {
        navigate('/games');
    }

    function openCartViewPage() {
        navigate('/carts');
    }

    function openWalletPage() {
        navigate('/wallet');
    }

    return (
        <div className="h-15 bg-gray-600/60 flex flex-row space-x-5 items-center">
            <div className="h-8 ml-52">
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline border-l" onClick={openGamesPage}>Games</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline">My Games</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={openCartViewPage}>Cart</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline">Account</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={openWalletPage}>Wallet</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={handleLogout}>Logout</button>
            </div>
        </div>
    );
}

export default NavBar;