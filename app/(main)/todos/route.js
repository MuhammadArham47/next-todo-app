import todosData from '../../../todos.json';
import { writeFile } from 'node:fs/promises';

export function GET() {
    return Response.json(todosData);
};

export async function POST(request) {
    const body = await request.json();
    await writeFile('todos.json', JSON.stringify([body, ...todosData], null, 2));
    return Response.json({ message: "Todo Created Successfully" }, body);
};