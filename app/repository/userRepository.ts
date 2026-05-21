import { getDb } from "../libs/db"

export type UserReturnLogin = {
    id: string,
    name: string,
}

const userRepository = {
    login: async (
        login: string,
        password: string,
    ): Promise<UserReturnLogin[]> => {
        const db = await getDb();
        return await db.select<UserReturnLogin[]>(
            'SELECT id, name FROM user WHERE login=$1 AND password=$2',
            [login, password],
        );
    },
};

export default userRepository;