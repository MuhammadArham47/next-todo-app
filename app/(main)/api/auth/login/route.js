import { cookies } from "next/headers";
import connect from "../../../../../lib/db";
import { createToken, verifyToken } from "../../../../../lib/jwt";
import userModel from "../../../../../models/user";
import { createSession } from "../../../../../lib/session";
import bcrypt from 'bcrypt';


export async function POST(request) {
    await connect();
    const { email, password } = await request.json();
    if (!email || !password) {
        return new Response(JSON.stringify({ error: 'All fields are required' }), { status: 400 });
    }
    const userExist = await userModel.findOne({ email });
    if (!userExist) {
        return new Response(JSON.stringify({ message: 'Invalid Credentials' }), { status: 404 });
    }
    const hashedPasswordMatch = await bcrypt.compare(password, userExist.password);
    if (!hashedPasswordMatch) {
        return new Response(JSON.stringify({ message: 'Invalid Credentials' }), { status: 401 });
    }
    const createSessionToken = await createSession(userExist._id);
    if (!createSessionToken) {
        return new Response(JSON.stringify({ message: 'Session not created' }), { status: 500 });
    }

    if (userExist.isVerified === false) {
        userExist.isVerified = true;
        await userExist.save();
    };

    return new Response(JSON.stringify({ message: 'Login successful' }), { status: 200 });
}