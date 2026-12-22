import connect from "../../../../../lib/db";
import todoModel from "../../../../../models/todo";

export async function PATCH(request, { params }) {
    await connect();
    const { id } = await params;
    const body = await request.json();

    const findTodo = await todoModel.findById(id);
    if (!findTodo) {
        return new Response("Not Found", { status: 404 });
    }

    if (body.action === 'toggle') {
        const ToggleTodo = await todoModel.findByIdAndUpdate(
            id,
            { completed: !findTodo.completed },
            { new: true }
        );
    } else {
        const updateTodo = await todoModel.findByIdAndUpdate(
            id,
            body,
            { new: true }
        );
    }

    return new Response({ message: 'todo update' }, { status: 200 });
};

export async function DELETE(_, { params }) {
    await connect();
    const { id } = await params;
    const findTodo = await todoModel.findById(id);
    if (!findTodo) {
        return new Response("Not Found", { status: 404 });
    };
    const deleteTodo = await todoModel.findByIdAndDelete(id);
    return new Response({ message: 'todo deleted' }, { status: 200 });
};