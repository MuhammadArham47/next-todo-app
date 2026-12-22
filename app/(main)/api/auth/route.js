import { cookies } from "next/headers";
import connect from "../../../../lib/db";
import { checkUser } from "../../../../lib/auth";
import userModel from "../../../../models/user";
import { checkSession, deleteSession } from "../../../../lib/session";
import { console } from "inspector";


export async function GET(request) {
    await connect();
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    const checkUserToken = await checkSession(token);
    console.log(checkUserToken);
    if (!checkUserToken) {
        return new Response(JSON.stringify({ message: 'Invalid token' }), { status: 401 });
    }
    return new Response(JSON.stringify({user: checkUserToken.userFind, message: 'Authentication successful', success: true}), { status: 200 });
};

export async function POST(request, { params }) {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    const checkUserSession = await deleteSession(token);
    if (!checkUserSession) {
        return new Response(JSON.stringify({ message: 'Invalid token' }), { status: 401 });
    };
    cookieStore.delete('session');
    return new Response(JSON.stringify({ message: 'Logout successful', success: true}), { status: 200 });
};