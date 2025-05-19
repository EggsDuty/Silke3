import { zodResolver } from "@hookform/resolvers/zod";
import { registerClientSchema, registerClientType, registerDeveloperSchema, registerDeveloperType } from "../components/types";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { DjangoBackend } from "../components/api/axios";
import { useNavigate } from "react-router";
import { countries } from "../components/countries";

function RegisterPage() {
    const navigate = useNavigate();
    const [role, setRole] = useState<"client" | "developer">("client");

    const { register: registerDeveloperField, handleSubmit: handleDeveloperSubmit, formState: { errors: developerErrors, isSubmitting: isSubmittingDeveloper } } = useForm<registerDeveloperType>({
        mode: 'onChange',
        resolver: zodResolver(registerDeveloperSchema)
    });

    const { register: registerClientField, handleSubmit: handleClientSubmit, formState: { errors: clientErrors, isSubmitting: isSubmittingClient } } = useForm<registerClientType>({
        mode: 'onChange',
        resolver: zodResolver(registerClientSchema)
    });

    async function handleDeveloperRegister(data: registerDeveloperType) {
        await DjangoBackend.post('/api/register/', data);
        navigate('/login');
    }

    async function handleClientRegister(data: registerClientType) {
        await DjangoBackend.post('/api/register/', data);
        navigate('/login');
    }

    return (
        <>
            <div className="flex flex-row w-[40vw] space-x-10 m-auto mt-20 justify-center">
                <button className={`${role === "client" && "border-white"} bg-blue-500/80 hover:bg-blue-400 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-full rounded-md`} onClick={() => setRole("client")}>Client</button>
                <button className={`${role === "developer" && "border-white"} bg-blue-500/80 hover:bg-blue-400 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-full rounded-md`} onClick={() => setRole("developer")}>Developer</button>
            </div>

            {role === "developer" ?
                <>
                    <form onSubmit={handleDeveloperSubmit(handleDeveloperRegister)} className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-[40vw] pl-10 border-l-2 font-mono font-bold mt-5 mb-20">
                        <div className="flex flex-col space-y-2">
                            <label>Email</label>
                            <input
                                {...registerDeveloperField("email")}
                                placeholder="client@mail.com"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="email"
                            >
                            </input>
                        </div>
                        {developerErrors.email && (
                            <p className="text-red-500">{`${developerErrors.email.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2">
                            <label>Password</label>
                            <input
                                {...registerDeveloperField("password")}
                                placeholder="********"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="password"
                            >
                            </input>
                        </div>
                        {developerErrors.password && (
                            <p className="text-red-500">{`${developerErrors.password.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2">
                            <label>Username</label>
                            <input
                                {...registerDeveloperField("username")}
                                placeholder="username"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="text"
                            >
                            </input>
                        </div>
                        {developerErrors.username && (
                            <p className="text-red-500">{`${developerErrors.username.message}`}</p>
                        )}

                        <div className="flex flex-row space-x-5">
                            <div className="flex flex-col space-y-2 w-full">
                                <label>First Name</label>
                                <input
                                    {...registerDeveloperField("first_name")}
                                    placeholder="Name"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Last Name</label>
                                <input
                                    {...registerDeveloperField("last_name")}
                                    placeholder="Surname"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                        </div>
                        {developerErrors.first_name && (
                            <p className="text-red-500">{`${developerErrors.first_name.message}`}</p>
                        )}
                        {developerErrors.last_name && (
                            <p className="text-red-500">{`${developerErrors.last_name.message}`}</p>
                        )}


                        <div className="flex flex-col space-y-2">
                            <label>Country</label>
                            <select
                                {...registerDeveloperField("country")}
                                className="border p-1 bg-black/50 rounded-sm"
                            >
                                {countries.map((country) => (
                                    <option value={country.code}>{country.name}</option>
                                ))}
                            </select>
                        </div>
                        {developerErrors.country && (
                            <p className="text-red-500">{`${developerErrors.country.message}`}</p>
                        )}


                        <div className="flex flex-row space-x-5">
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Address</label>
                                <input
                                    {...registerDeveloperField("address")}
                                    placeholder="Address"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Post Code</label>
                                <input
                                    {...registerDeveloperField("post_code")}
                                    placeholder="post code"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                        </div>
                        {developerErrors.address && (
                            <p className="text-red-500">{`${developerErrors.address.message}`}</p>
                        )}
                        {developerErrors.post_code && (
                            <p className="text-red-500">{`${developerErrors.post_code.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2 w-full">
                            <label>Phone Number</label>
                            <input
                                {...registerDeveloperField("phone_number")}
                                placeholder="+XXXXXXXX"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="text"
                            >
                            </input>
                        </div>
                        {developerErrors.phone_number && (
                            <p className="text-red-500">{`${developerErrors.phone_number.message}`}</p>
                        )}

                        <hr />

                        <div className="flex flex-col space-y-2 w-full">
                            <label>Developer Name</label>
                            <input
                                {...registerDeveloperField("developer_name")}
                                placeholder="Developer Name"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="text"
                            >
                            </input>
                        </div>
                        {developerErrors.developer_name && (
                            <p className="text-red-500">{`${developerErrors.developer_name.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2 w-full">
                            <label>Description</label>
                            <textarea
                                {...registerDeveloperField("description")}
                                placeholder="Developer description..."
                                className="border p-1 bg-black/50 rounded-sm"
                            >
                            </textarea>
                        </div>
                        {developerErrors.description && (
                            <p className="text-red-500">{`${developerErrors.description.message}`}</p>
                        )}


                        <div className="flex flex-row space-x-5">
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Country Established</label>
                                <input
                                    {...registerDeveloperField("country_established")}
                                    placeholder="Country Established"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Established At</label>
                                <input
                                    {...registerDeveloperField("established_at")}
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="date"
                                >
                                </input>
                            </div>
                        </div>
                        {developerErrors.country_established && (
                            <p className="text-red-500">{`${developerErrors.country_established.message}`}</p>
                        )}
                        {developerErrors.established_at && (
                            <p className="text-red-500">{`${developerErrors.established_at.message}`}</p>
                        )}

                        <input
                            {...registerDeveloperField("role")}
                            value={"developer"}
                            type="hidden"
                        >
                        </input>
                        <button disabled={isSubmittingDeveloper} className="bg-emerald-800/80 hover:bg-emerald-800/60 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Register</button>
                    </form>
                </> :
                <>
                    <form onSubmit={handleClientSubmit(handleClientRegister)} className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-[40vw] pl-10 border-l-2 font-mono font-bold mt-5 mb-20">
                        <div className="flex flex-col space-y-2">
                            <label>Email</label>
                            <input
                                {...registerClientField("email")}
                                placeholder="client@mail.com"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="email"
                            >
                            </input>
                        </div>
                        {clientErrors.email && (
                            <p className="text-red-500">{`${clientErrors.email.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2">
                            <label>Password</label>
                            <input
                                {...registerClientField("password")}
                                placeholder="********"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="password"
                            >
                            </input>
                        </div>
                        {clientErrors.password && (
                            <p className="text-red-500">{`${clientErrors.password.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2">
                            <label>Username</label>
                            <input
                                {...registerClientField("username")}
                                placeholder="username"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="text"
                            >
                            </input>
                        </div>
                        {clientErrors.username && (
                            <p className="text-red-500">{`${clientErrors.username.message}`}</p>
                        )}

                        <div className="flex flex-row space-x-5">
                            <div className="flex flex-col space-y-2 w-full">
                                <label>First Name</label>
                                <input
                                    {...registerClientField("first_name")}
                                    placeholder="Name"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Last Name</label>
                                <input
                                    {...registerClientField("last_name")}
                                    placeholder="Surname"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                        </div>
                        {clientErrors.first_name && (
                            <p className="text-red-500">{`${clientErrors.first_name.message}`}</p>
                        )}
                        {clientErrors.last_name && (
                            <p className="text-red-500">{`${clientErrors.last_name.message}`}</p>
                        )}


                        <div className="flex flex-col space-y-2">
                            <label>Country</label>
                            <select
                                {...registerClientField("country")}
                                className="border p-1 bg-black/50 rounded-sm"
                            >
                                {countries.map((country) => (
                                    <option value={country.code}>{country.name}</option>
                                ))}
                            </select>
                        </div>
                        {clientErrors.country && (
                            <p className="text-red-500">{`${clientErrors.country.message}`}</p>
                        )}


                        <div className="flex flex-row space-x-5">
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Address</label>
                                <input
                                    {...registerClientField("address")}
                                    placeholder="Address"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                            <div className="flex flex-col space-y-2 w-full">
                                <label>Post Code</label>
                                <input
                                    {...registerClientField("post_code")}
                                    placeholder="post code"
                                    className="border p-1 bg-black/50 rounded-sm"
                                    type="text"
                                >
                                </input>
                            </div>
                        </div>
                        {clientErrors.address && (
                            <p className="text-red-500">{`${clientErrors.address.message}`}</p>
                        )}
                        {clientErrors.post_code && (
                            <p className="text-red-500">{`${clientErrors.post_code.message}`}</p>
                        )}

                        <div className="flex flex-col space-y-2 w-full">
                            <label>Phone Number</label>
                            <input
                                {...registerClientField("phone_number")}
                                placeholder="+XXXXXXXX"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="text"
                            >
                            </input>
                        </div>
                        {clientErrors.phone_number && (
                            <p className="text-red-500">{`${clientErrors.phone_number.message}`}</p>
                        )}

                        <hr />

                        <div className="flex flex-col space-y-2 w-full">
                            <label>Steam Code</label>
                            <input
                                {...registerClientField("steam_code")}
                                placeholder="Steam Code"
                                className="border p-1 bg-black/50 rounded-sm"
                                type="text"
                            >
                            </input>
                        </div>
                        {clientErrors.steam_code && (
                            <p className="text-red-500">{`${clientErrors.steam_code.message}`}</p>
                        )}
                        <input
                            {...registerClientField("role")}
                            value={"client"}
                            type="hidden"
                        >
                        </input>
                        <button disabled={isSubmittingClient} className="bg-emerald-800/80 hover:bg-emerald-800/60 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Register</button>
                    </form>
                </>}
        </>
    );
}

export default RegisterPage;