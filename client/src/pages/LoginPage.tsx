import { useForm } from "react-hook-form";
import { userLoginSchema, userLoginType } from "../components/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { isUserAuthenticated, login } from "../components/api/axios";
import { useNavigate } from "react-router";
import { useAuth } from "../components/api/AuthProvider";
import { useState } from "react";

function LoginPage() {
    const { setUser } = useAuth();
    const navigate = useNavigate();
    const [loginError, setLoginError] = useState(false);

    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<userLoginType>({
        mode: 'onChange',
        resolver: zodResolver(userLoginSchema)
    });

    async function handleLogin(loginInfo: userLoginType) {
        const success = await login(loginInfo.email, loginInfo.password);

        if (success) {
            const user = await isUserAuthenticated();
            if (setUser) {
                setLoginError(false);
                setUser(user);
            }
            navigate('/');
        } else {
            reset();
            setLoginError(true);
        }
    }

    return (
        <form className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20" onSubmit={handleSubmit(handleLogin)}>
            <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
                <label>Name</label>
                <input
                    {...register("email")}
                    type="email"
                    placeholder="name@email.com"
                    className="border p-1 bg-black/50 rounded-sm"
                >
                </input>
                {errors.email && (
                    <p className="text-red-500">{`${errors.email.message}`}</p>
                )}
            </div>
            <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
                <label>Password</label>
                <input
                    {...register("password")}
                    type="password"
                    placeholder="password"
                    className="border p-1 bg-black/50 rounded-sm"
                >
                </input>
                {errors.password && (
                    <p className="text-red-500">{`${errors.password.message}`}</p>
                )}
            </div>
            {loginError && <p className="text-red-500">Wrong e-mail or password.</p>}
            <div className="flex flex-row items-center space-x-5 mt-3">
                <button disabled={isSubmitting} className="bg-emerald-800/80 hover:bg-emerald-800/60 px-3 py-1 text-xl border cursor-pointer text-center w-20 rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Login</button>
                <button className="text-white hover:underline" onClick={() => navigate('/register')}>Don't have an account? Click here!</button>
            </div>
        </form>
    );
}

export default LoginPage;