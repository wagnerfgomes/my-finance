'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type User = {
	id: string;
	name: string;
};

type AuthContextValue = {
	user: User | null;
	setLogin: (user: User | null) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthContextProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [user, setUser] = useState<User | null>(null);

	const value = useMemo<AuthContextValue>(
		() => ({
			user,
			setLogin: setUser,
		}),
		[user]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default function useAuth() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error('useAuth deve ser usado dentro de AuthContextProvider');
	}

	return context;
}
