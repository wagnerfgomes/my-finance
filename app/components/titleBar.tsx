'use client'
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { useState } from 'react';


export default function TitleBar({title}:{title?: string}) {
    const [isMaximize, setIsMaximize] = useState<boolean>(false)
    const appWindow = getCurrentWindow();
    return (
        <div className="w-full h-fit bg-abyss-800 flex flex-col">
            <div data-tauri-drag-region className="bg-white/5 h-3"></div>
            <div className="flex justify-between p-8">
                <h1 className='text-white/50 text-xs'>{title}teste</h1>
                <div className="flex gap-8">
                    <button
                        onClick={() => {
                            appWindow.minimize();
                        }}
                        className="toolbar-btn bg-yellow-600 hover:bg-yellow-500"
                        id="titlebar-minimize"
                        title="minimizar">
                        <Minus size={10} className="text-black m-4" />
                    </button>
                    <button
                        onClick={() => {
                            appWindow.toggleMaximize();
                            setIsMaximize(!isMaximize);
                        }}
                        className="toolbar-btn bg-green-600 hover:bg-green-500"
                        id="titlebar-maximize"
                        title="maximizar">
                        {isMaximize ? (
                            <Minimize2 size={10} className="text-black m-4" />
                        ) : (
                            <Maximize2 size={10} className="text-black m-4" />
                        )}
                    </button>
                    <button
                        onClick={() => {
                            appWindow.close();
                        }}
                        className="toolbar-btn bg-red-600 hover:bg-red-500"
                        id="titlebar-close"
                        title="fechar">
                        <X size={10} className="text-black m-4 " />
                    </button>
                </div>
            </div>
        </div>
    );
}
