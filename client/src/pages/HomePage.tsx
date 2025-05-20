import { useAuth } from "../components/api/AuthProvider";
import { useEffect } from "react";

function HomePage() {
    const { user, loading } = useAuth();

    useEffect(() => {
        if (!loading) {
            console.log(user);
        }
    }, [loading]);

    return (
        <div className="p-10 rounded-lg bg-gray-500 mt-15 w-max m-auto">
            <h1 className="text-6xl text-purple-800 font-[Verdana]">Welcome to the silkė store</h1>
        </div>
    );
}

export default HomePage;