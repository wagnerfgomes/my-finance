'use client';
import { Button, Separator } from '@radix-ui/themes';
import { Eye, EyeClosed } from 'lucide-react';
import { useState } from 'react';

export default function Login() {
    const [isVisible, setIsVisible] = useState<boolean>(false);

    const inputStyles ='border border-abyss-600 rounded-lg placeholder:text-sm px-12 py-6 focus-visible:border-abyss-300 outline-none hover:border-abyss-300 w-full';
    return (
        <section className="w-full h-dvh flex flex-col justify-center items-center">
            <div className="card flex flex-col justify-center items-center gap-32">
                <div className="flex flex-col gap-16 justify-center items-center">
                    <h2 className="text-indigo-400 text-4xl font-bold uppercase">
                        My Finance
                    </h2>
                    <p>Seja bem vindo!</p>
                </div>
                <Separator size={'4'} />
                <form
                    className="w-300! flex flex-col gap-16 text-sm "
                    action="">
                    <div className="flex flex-col gap-6">
                        <label htmlFor="login">Login</label>
                        <input
                            className={inputStyles}
                            type="text"
                            name="login"
                            id="login"
                            placeholder="Digite seu Login"
                        />
                    </div>
                    <Separator size="4" />
                    <div className="flex flex-col gap-6">
                        <label htmlFor="password">Senha</label>
                        <div className="relative w-full h-fit">
                            <input
                                className={inputStyles}
                                type={isVisible ? 'text' : 'password'}
                                name="password"
                                id="password"
                                placeholder="Digite seu Senha"
                            />
                            <Button
                                type="button"
                                onClick={() => {
                                    setIsVisible(!isVisible);
                                }}
                                className="absolute! rounded-full! p-4! top-7! right-12! z-10"
                                variant="ghost"
                                size="1">
                                {isVisible ? (
                                    <Eye size={20} />
                                ) : (
                                    <EyeClosed
                                        className="text-abyss-600"
                                        size={20}
                                    />
                                )}
                            </Button>
                        </div>
                    </div>
                    <Button>Fazer Login</Button>
                </form>
            </div>
        </section>
    );
}
