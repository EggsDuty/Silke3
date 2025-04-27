import { useNavigate } from "react-router";
import { useAuth } from "./AuthProvider";
import { Role } from "../types";
import { ReactNode } from 'react';

interface Props {
    requiredRole?: Role;
    children: ReactNode; // 👈 add children here
}

function PrivateRoute({ requiredRole, children }: Props) {
    const navigate = useNavigate();
    const { user } = useAuth();

    if (!user) {
        navigate('/login');
        return null;
    }

    if (requiredRole) {
        if (user.role !== Role[requiredRole]) {
            navigate('/login');
            return null;
        }
    }

    return (
        <>
            {children}
        </>
    );
}

export default PrivateRoute;