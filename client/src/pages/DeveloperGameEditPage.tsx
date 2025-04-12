import { useForm } from "react-hook-form";
import { gameSchema, gameType } from "../components/Types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "react-router";

function DeveloperGameEditPage() {
    const { id } = useParams(); 

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
      } = useForm<gameType>({
        resolver: zodResolver(gameSchema),
        defaultValues: gameInfo,
      });

    async function onSubmit() {

    }

    return (
        <>
            <h1>Developer game edit page</h1>
            <form onSubmit={handleSubmit(onSubmit)}>

            </form>
        </>
    );
}

export default DeveloperGameEditPage;