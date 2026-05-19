import userRepository, { UserReturnLogin } from '../repository/userRepository';

const userService = {
    login: async (
        login: string,
        password: string,
    ): Promise<UserReturnLogin | null> => {
        const user = userRepository.login(login, password);
        return user;
    },
};

export default userService;
