import jwt from 'jsonwebtoken';

const checkUser = (token) => {
    if (!token) {
        return new Response({message: 'No token provided'}, {status: 401});
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        return decoded;
    } catch (error) {
        return new Response({message: 'Invalid token'}, {status: 401});
    }
};

export { checkUser };