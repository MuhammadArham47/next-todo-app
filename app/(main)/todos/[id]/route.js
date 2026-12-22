import { writeFile } from "node:fs/promises";
import userTodos from '../../../../todos.json';

export async function PATCH(request, {params}) {
    const { id } = await params;
    const data = await request.json();
    const todo = userTodos.find(todo => todo.id === id);
    if (!todo) {
        return Response.json('Todo not found', { status: 404 });
    };
    if(data.action === "toggle") {
        todo.completed = !todo.completed;
    } else {
        let { title, description, priority, category } = data;
        if (title) todo.title = title;
        if (description) todo.description = description;
        if (priority) todo.priority = priority;
        if (category) todo.category = category;

        await writeFile("todos.json", JSON.stringify(userTodos, null, 2));
    };
    return Response.json({message: "Todo Update Successfully"},todo);
};

export async function DELETE(_, {params}) {
    const { id } = await params;
    const todo = userTodos.find(todo => todo.id === id);
    if (!todo) {
        return Response.json('Todo not found', { status: 404 });
    }
    const newTodoData = userTodos.filter(todo => todo.id !== id);
    await writeFile("todos.json", JSON.stringify(newTodoData, null, 2));
    return Response.json({message: "Todo Deleted Successfully"},todo);
};