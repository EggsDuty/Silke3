import { createContext, useContext, useEffect, useState } from "react";
import { isUserAuthenticated } from "./axios";
import { userType } from "../types";

interface providerProps {
    user: userType | null,
    loading: boolean
}

const AuthContext = createContext<providerProps>({ user: null, loading: true });

export function AuthProvider({ children }: any) {
    const [user, setUser] = useState<userType | null>(null);
    const [loading, setLoading] = useState(true);

    async function getAuthenticatedUser() {
        try {
            const user = await isUserAuthenticated();
            setUser(user);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getAuthenticatedUser();
    }, [window.location.pathname]);

    return (
        <AuthContext.Provider value={{ user, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);