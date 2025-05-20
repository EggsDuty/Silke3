import { useNavigate } from "react-router";
import { logout } from "./api/axios";
import { useAuth } from "./api/AuthProvider";
import { useEffect, useState } from "react";

function NavBar() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    const [role, setRole] = useState<string | null>(null);

    async function handleLogout() {
        const success = await logout();
        if (success) {
            navigate('/login');
            navigate(0);
        }
    }

    function openGamesPage() {
        navigate('/games');
    }

    useEffect(() => {
        if (loading) return;
        if (user) {
            setRole(user.role);
        } else {
            setRole(null);
        }
    }, [loading, user]);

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
                {role && role === "developer" && <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={() => navigate('/developer/games')}>My Games</button>}
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={openCartViewPage}>Cart</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline">Account</button>
                <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={openWalletPage}>Wallet</button>
                {role && <button className="text-gray-300 px-10 py-1 text-xl border-r cursor-pointer hover:underline" onClick={handleLogout}>Logout</button>}
            </div>
        </div>
    );
}

export default NavBar;