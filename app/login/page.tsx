'use client';
import { Button, Separator } from '@radix-ui/themes';
import { Eye, EyeClosed } from 'lucide-react';
import { SubmitEvent, useState } from 'react';
import z from 'zod';
import { $ZodIssue } from 'zod/v4/core';
import userService from '../service/userService';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import useAuth from '../contexts/AuthContext';

export const LoginParse = z.object({
    login: z.string().min(5, 'O login deve conter no mínimo 5 caracteres'),
    password: z.string().min(6, 'A senha deve conter no mínimo 6 caracteres'),
});

export type Login = z.infer<typeof LoginParse>;

export default function Login() {
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const [formError, setFormError] = useState<$ZodIssue[] | null>(null);
    const { setLogin } = useAuth();
    const router = useRouter()

    async function formHandler(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));

        const parseData = LoginParse.safeParse(data);

        if (!parseData.success) {
            setFormError(parseData.error.issues);
            return;
        }

        setFormError(null);
        const credentials: Login = parseData.data;

        try {
            const result = await userService.login(
                credentials.login,
                credentials.password,
            );

            if (!result) {
                toast.error(`O usuário ${credentials.login} não existe`);
                return;
            }
            const user = {
                name: result.name,
                id: result.id,
            };
            setLogin(user);
            toast.success('login realizado!!')
            router.replace("/dashboard")

        } catch (error) {
            console.error(error);
        }
    }

    const inputStyles =
        'border border-abyss-600 rounded-lg placeholder:text-sm px-12 py-6 focus-visible:border-abyss-300 outline-none hover:border-abyss-300 w-full';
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
                    onSubmit={formHandler}>
                    <div className="flex flex-col gap-6">
                        <label htmlFor="login">Loginㅤ</label>
                        <input
                            className={inputStyles}
                            type="text"
                            name="login"
                            id="login"
                            placeholder="Digite seu Login"
                        />
                        <p className="text-red-500 ">
                            {formError
                                ? `${
                                      formError.find(item => {
                                          return item.path[0] === 'login';
                                      })?.message
                                  }ㅤ`
                                : 'ㅤ'}
                        </p>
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
                        <p className="text-red-500">
                            {formError
                                ? `${
                                      formError.find(item => {
                                          return item.path[0] === 'password';
                                      })?.message
                                  }ㅤ`
                                : 'ㅤ'}
                        </p>
                    </div>
                    <Button>Fazer Login</Button>
                </form>
            </div>
        </section>
    );
}
