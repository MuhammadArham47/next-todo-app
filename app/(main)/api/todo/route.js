import { cookies } from "next/headers";
import connect from "../../../../lib/db";
import todoModel from "../../../../models/todo";

export async function GET(request) {
    await connect();
    const todo = await todoModel.find().sort({createdAt: -1});
    // const cookieStore = await cookies();
    // cookieStore.set({
    //     httpOnly: true,
    //     maxAge: 60 * 60 * 24
    // })
    // console.log(cookieStore.getAll());
    return new Response(JSON.stringify(todo), {
        status: 200,
        headers: {
            'Set-Cookie': 'Name=Muhammad Arham'
        }
    });
};

export async function POST(request) {
    await connect();
    const body = await request.json();
    const todo = await todoModel.create(body);
    return new Response(JSON.stringify(todo), {status: 200});
};

