import userRepository, { UserReturnLogin } from '../repository/userRepository';

const userService = {
    login: async (
        login: string,
        password: string,
    ): Promise<UserReturnLogin | null> => {
        try {
            const user = userRepository.login(login, password);
            return user;
        } catch (error) {
            console.error(error);
            return null;
        }
    },
};

export default userService;