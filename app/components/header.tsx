'use client'
import { ChartNoAxesCombined, X } from "lucide-react";
import { useRouter } from "next/navigation";
import useAuth from "../contexts/AuthContext";

export default function Header(){

    const {setLogin} = useAuth()
    const router = useRouter()

    return (
        <header className="w-full flex justify-between items-center">
            <h2 className="text-4xl text-indigo-400 flex items-center gap-16">
                Dashboard
                <ChartNoAxesCombined size={40} />
            </h2>
            <button className="text-lg px-12 py-8 text-abyss-200 flex items-center gap-10 hover:bg-abyss-800 rounded-2xl" onClick={()=>{
                setLogin(null)
                router.replace("/login")
            }}>
                <X size={20}/> sair
            </button>
        </header>
    );
}