import { useForm } from "react-hook-form";
import { userSchema, userType } from "../components/types";
import { useEffect, useState } from "react";
import { useAuth } from "../components/api/AuthProvider";

import { useNavigate } from "react-router";
import { DjangoBackend } from "../components/api/axios";

function OrderPage() {
    const navigate = useNavigate();
    const {user, setUser} = useAuth();

    const [address, setAddress]=useState("");
    const [postCode, setPostCode]=useState("");
    const [phoneNumber, setPhoneNumber]=useState("");
   	const [errorAddr, setAddrError] = useState<string>("");
   	const [errorPostCode, setPostCodeError] = useState<string>("");
   	const [errorPhone, setPhoneError] = useState<string>("");

    useEffect(() => {
        if (user) {
            setAddress(user.address || "");
            setPostCode(user.post_code || "");
            setPhoneNumber(user.phone_number || "");
        }
    }, [user]);

    const adjustOrderData = (e) => {
        const { name, value } = e.target;
        if (name === "postCode") setPostCode(value);
        else if (name === "address") setAddress(value);
        else if (name === "phoneNumber") setPhoneNumber(value);
    };
    console.log(user);
    console.log('address', address);
    console.log('post code', postCode);
    console.log('phone number', phoneNumber);

    async function handleData(e?: React.FormEvent<HTMLFormElement>) {
        console.log('submitted');
		if (e) e.preventDefault()

		const areMandatoryFieldsFilled = await DjangoBackend.post('checkout/fieldValidation/', {
			address: address,
            postCode: postCode,
            phoneNumber: phoneNumber
		}) 
        console.log('Mandotary fields filled data',areMandatoryFieldsFilled);
		if (!areMandatoryFieldsFilled.data.valid) {
			setAddrError(areMandatoryFieldsFilled.data.errors["address"]);
            setPostCodeError(areMandatoryFieldsFilled.data.errors["postCode"]);
			setPhoneError(areMandatoryFieldsFilled.data.errors["phoneNumber"]);
			return
		}

		const areInputLengthValid = await DjangoBackend.post('checkout/inputLengthValidation/', {
			address: address,
            postCode: postCode,
            phoneNumber: phoneNumber
		})
        console.log('Input lengt valid data', areInputLengthValid);

		if (!areInputLengthValid.data.valid) {
			setAddrError(areInputLengthValid.data.errors["address"]);
            setPostCodeError(areInputLengthValid.data.errors["postCode"]);
			setPhoneError(areInputLengthValid.data.errors["phoneNumber"]);
			return
		}
		setAddrError("");
        setPostCodeError("");
        setPhoneError("");
        navigate(`/checkout`);
    }

    async function handleFormOrder() {
        const order = { address: address, postCode: postCode, phoneNumber: phoneNumber}
		const orderid = await DjangoBackend.post('/carts/', order)
        let id;
        if (orderid) {
            id = orderid.data.orderid;
        }
        setAddress("");
        setPostCode("");
        setPhoneNumber("");
        navigate(`/checkoutReview/${id}`);
    }

    return (
        <>
        <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Order Page</h1>
            <form onSubmit={(e) => handleData(e)} id="adjust-order-data" className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20 mb-20">
                <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
                    <label>Address</label>
                    <input
                        name="address"
                        type="text"
                        placeholder="Address"
                        className="border p-1 bg-black/50 rounded-sm"
                        value={address}
                        onChange={adjustOrderData}
                        >
                    </input>
                    {errorAddr && (
                        <p className="text-red-700">{`${errorAddr}`}</p>
                    )}
                </div>

                <div className="flex flex-col space-y-2">
                    <label>Post code</label>
                    <input
                        name="postCode"
                        placeholder="Your post code"
                        className="border p-1 bg-black/50 rounded-sm"
                        value={postCode}
                        onChange={adjustOrderData}
                    >
                    </input>
                </div>
                {errorPostCode && (
                    <p className="text-red-700">{`${errorPostCode}`}</p>
                )}

                <div className="flex flex-col space-y-2">
                    <label>Phone number</label>
                    <input
                        name="phoneNumber"
                        value={phoneNumber}
                        placeholder="Your phone number"
                        className="border p-1 bg-black/50 rounded-sm"
                        onChange={adjustOrderData}
                    >
                    </input>
                </div>
                {errorPhone && (
                    <p className="text-red-700">{`${errorPhone}`}</p>
                )}
                <div className="flex gap-4">
                    <button className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Save</button>
                    <button className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="button" onClick = {handleFormOrder}>Form order</button>
                </div>
			</form>
		</>
    );
}

export default OrderPage;