import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import { useState } from 'react';
import { DjangoBackend } from '../components/api/axios';
import { Dialog, DialogPanel } from "@headlessui/react";
import { useNavigate } from 'react-router';

const stripePromise = loadStripe("pk_test_51RQaXpR5rXgWMeSDpynn70rr2mxxENiCEwJx1gbXOR8S7XnE8FXDuHssipMSS9jZ6KI5GYGBqBCgIhiBZxhZKbDW00DAkzDth2") //Don't worry, this is a public key

export default function WalletAddPage() {
    const [amount, setAmount] = useState<number>(0);
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [show, setShow] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [errors, setErrors] = useState<{'negative':string, 'zero':string, "decimal":string}>()
    const [error, setError] = useState<string>()
    const navigate = useNavigate()
    async function handleAdd(){
        await DjangoBackend.post('/wallet/validate_amount', {'amount': amount}).then(async (validationRes)=>{
            if(validationRes.data.valid) {
                await DjangoBackend.post('/wallet/create_checkout_session', {'amount': amount}).then((res)=>{
                    setClientSecret(res.data.client_secret)
                    setSessionId(res.data.session_id)
                    setShow(true)
                })
            }
            setErrors(validationRes.data.errors);
        })
        
        
    }
    async function endPayment() {
        setShow(false)
        const res = await DjangoBackend.post('/wallet/verify_payment?session_id=' + sessionId);
            if (res.data.status === 'paid') {
                setError(undefined)
                navigate("/wallet")
            } else {
                setError("Payment not successful")
            }
            setShow(false)
    }

  return (
    <>
        <h1 className="text-4xl text-gray-300 font-bold text-center mt-5">Wallet Top-Up</h1>
        {error && <div className="font-bold border-3 border-red-700 text-red-700 bg-red-200 rounded-md px-4 py-1 my-3">
            <p className="align-middle inline-block font-mono text-lg">{error}</p>
        </div>}
        <form onSubmit={(e)=>{e.preventDefault();handleAdd()}} id="adjust-order-data" className="flex flex-col space-y-4 text-gray-300 text-lg m-auto w-max pl-10 border-l-2 font-mono font-bold mt-20 mb-20">
            <div className="flex flex-col space-y-2 text-gray-300 w-[50vw]">
                <label>Amount</label>
                <input
                    name="Amount"
                    type="number"
                    placeholder="Amount"
                    className="border p-1 bg-black/50 rounded-sm"
                    value={amount}
                    required
                    step={1}
                    onChange={(e)=>setAmount(parseFloat(e.target.value))}
                    >
                </input>
                {errors && errors['negative'] && <p className="text-red-700">{`${errors['negative']}`}</p>}
                {errors && errors['zero'] && <p className="text-red-700">{`${errors['zero']}`}</p>}
                {errors && errors['decimal'] && <p className="text-red-700">{`${errors['decimal']}`}</p>}

            </div>
            <div className="flex gap-4">
                <button className="bg-emerald-800/80 hover:bg-emerald-800/60 text-gray-300 mt-3 px-3 py-1 text-xl border cursor-pointer text-center w-max rounded-md disabled:bg-green-100 disabled:cursor-not-allowed" type="submit">Checkout</button>
            </div>
        </form>
    
        <Dialog open={show} onClose={endPayment}>
            <div className=" fixed inset-0 flex w-screen items-center justify-center p-4 z-10">
                <DialogPanel className=" border-solid rounded-lg border-blue-600 border-8 space-y-4 max-h-5/6 bg-gray-400 flex items-center flex-col">
                    <div className="payment-container overflow-y-auto w-96">
                        <EmbeddedCheckoutProvider
                            stripe={stripePromise}
                            options={{ "clientSecret": clientSecret }}
                        >
                            <EmbeddedCheckout />
                        </EmbeddedCheckoutProvider>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
        
    </>
  )
}
