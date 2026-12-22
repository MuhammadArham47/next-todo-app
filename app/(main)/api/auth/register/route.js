import { cookies } from "next/headers";
import connect from "../../../../../lib/db";
import { createToken } from "../../../../../lib/jwt";
import userModel from "../../../../../models/user";
import bcrypt from 'bcrypt';


export async function POST(request) {
    await connect();
    const { name, email, password } = await request.json();
    if (!name || !email || !password) {
        return new Response(JSON.stringify({ error: 'All fields are required' }), { status: 400 });
    }
    const userExist = await userModel.findOne({ email });
    if (userExist) {
        return new Response(JSON.stringify({ message: 'User already exists' }), { status: 400 });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userModel.create({ name, email, password: hashedPassword });
    return new Response(JSON.stringify({ message: 'User created successfully' }), { status: 200 });
};