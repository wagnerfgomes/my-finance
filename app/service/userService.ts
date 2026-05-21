import userRepository, { UserReturnLogin } from '../repository/userRepository';

const userService = {
    login: async (
        login: string,
        password: string,
    ): Promise<UserReturnLogin | null> => {
        const users = await userRepository.login(login, password);
        return users[0] ?? null;
    },
};

export default userService;
