import { ChartNoAxesCombined } from "lucide-react";

export default function Header(){
    return (
        <header className="w-full">
            <h2 className="text-3xl flex items-center gap-16">
                Dashboard
                <ChartNoAxesCombined size={28} />
            </h2>
        </header>
        
    );
}