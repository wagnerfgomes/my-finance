import { ChartNoAxesCombined } from "lucide-react";

export default function Header(){
    return (
        <header className="w-full">
            <h2 className="text-4xl text-indigo-400 flex items-center gap-16">
                Dashboard
                <ChartNoAxesCombined size={40} />
            </h2>
        </header>
    );
}