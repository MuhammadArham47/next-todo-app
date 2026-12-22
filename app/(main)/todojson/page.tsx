'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  ListTodo,
  ClipboardList,
  CheckCircle2,
  Inbox,
  Check,
  Pencil,
  Trash2,
  X,
  Flag,
  Folder,
  Sun,
  Moon,
} from 'lucide-react';
import TodosData from '../../../todos.json'
import { useTheme } from 'next-themes';

/* ----------------------------- Types ----------------------------- */

type Priority = 'low' | 'medium' | 'high';
type Category = 'personal' | 'work' | 'shopping' | 'health' | 'other';
type TodoFilter = 'all' | 'active' | 'completed';
type ViewMode = 'list' | 'create' | 'edit';

interface Todo {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  completed: boolean;
  createdAt: string;
}

/* --------------------------- Metadata maps --------------------------- */

const PRIORITY_META: Record<
  Priority,
  { label: string; dot: string; badge: string }
> = {
  low: {
    label: 'Low',
    dot: 'bg-sky-500',
    badge: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
  },
  medium: {
    label: 'Medium',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  },
  high: {
    label: 'High',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  },
};

const CATEGORY_META: Record<Category, { label: string; badge: string }> = {
  personal: {
    label: 'Personal',
    badge: 'bg-stone-100 text-stone-700 ring-1 ring-inset ring-stone-600/15',
  },
  work: {
    label: 'Work',
    badge:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  },
  shopping: {
    label: 'Shopping',
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
  },
  health: {
    label: 'Health',
    badge: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20',
  },
  other: {
    label: 'Other',
    badge: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/15',
  },
};

const CATEGORY_OPTIONS: Category[] = [
  'personal',
  'work',
  'shopping',
  'health',
  'other',
];
const PRIORITY_OPTIONS: Priority[] = ['low', 'medium', 'high'];

const FILTERS: { value: TodoFilter; label: string; icon: typeof ListTodo }[] = [
  { value: 'all', label: 'All', icon: ListTodo },
  { value: 'active', label: 'Active', icon: ClipboardList },
  { value: 'completed', label: 'Completed', icon: CheckCircle2 },
];

// const SEED_TODOS = TodosData as unknown as Todo[];

/* ----------------------------- Page ----------------------------- */

export default function Home() {

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(()=> {
  async function fetchTodos () {
    try {
      const resposnse = await fetch('/todos');
      const data = await resposnse.json();
      setTodos(data) as unknown as Todo[];
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };  
  fetchTodos()
}, []);

  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [view, setView] = useState<ViewMode>('list');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const themeToggle = () => setTheme(theme === 'light' ? 'dark' : 'light');

  /* --- Form state (shared by create/edit) --- */
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as Priority,
    category: 'personal' as Category,
  });
  const [touched, setTouched] = useState(false);

  const titleError = touched && form.title.trim().length === 0;

  const counts = useMemo(
    () => ({
      all: todos.length,
      active: todos.filter((t) => !t.completed).length,
      completed: todos.filter((t) => t.completed).length,
    }),
    [todos]
  );

  const visibleTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed);
    if (filter === 'completed') return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  /* --- Handlers (swap for API / Supabase later) --- */
  const resetForm = () => {
    setForm({
      title: '',
      description: '',
      priority: 'medium',
      category: 'personal',
    });
    setTouched(false);
  };

  const openCreate = () => {
    resetForm();
    setEditingTodo(null);
    setView('create');
  };

  const openEdit = (todo: Todo) => {
    setForm({
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      category: todo.category,
    });
    setEditingTodo(todo);
    setTouched(false);
    setView('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (form.title.trim().length === 0) return;

    const toasts = document.getElementById('toast');
    
    if (view === 'edit' && editingTodo) {
      try {
        const resposnse = await fetch(`/todos/${editingTodo.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: form.title,
            description: form.description,
            priority: form.priority,
            category: form.category,
          }),
        });
        if (resposnse.ok) {
          toasts?.classList.add('opacity-100')
            if (toasts) {
              toasts.textContent = 'Edit todo successfully 💯'
            }
          setTodos((prev) =>
        prev.map((t) =>
          t.id === editingTodo.id
            ? {
                ...t,
                title: form.title.trim(),
                description: form.description.trim(),
                priority: form.priority,
                category: form.category,
              }
            : t
        )
      );
      }
      } catch (error) {
        console.log(error);
      } finally {
        setTimeout(() => {
            toasts?.classList.remove('opacity-100');
          }, 2500);
        setEditingTodo(null);
      }
    } else {
      let newTodo = {
        id: crypto.randomUUID(),
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        category: form.category,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      async function postTodos(newTodo: object) {
        try {
          const response = await fetch('/todos', { 
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(newTodo),  
          });
          if (response.ok) {
            toasts?.classList.add('opacity-100')
            if (toasts) {
              toasts.textContent = 'Todo added successfully ✅'
            }
          }
        } catch (error) {
          console.log(error);
          toasts?.classList.add('opacity-100')
          if (toasts) {
            toasts.textContent = 'Error adding todo ❌'
          }
        } finally {
          setTimeout(() => {
            toasts?.classList.remove('opacity-100');
          }, 2500);
        }
      }
      postTodos(newTodo);
      setTodos((prev) => [newTodo, ...prev]);
    }
    resetForm();
    setView('list');
  };


  const handleToggle = async (id: string) => {
    const toasts = document.getElementById('toast');
    try {
      const response = await fetch(`/todos/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: "toggle" }),
      });
      if (response.ok) {
        toasts?.classList.add('opacity-100')
        if (toasts) {
          toasts.textContent = 'Status Updated 👌'
        }
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
        );
      };
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        toasts?.classList.remove('opacity-100');
      }, 2500);
    }
  };

  const handleDelete = async (id: string) => {
    const toasts = document.getElementById('toast');
    try {
      const response = await fetch(`/todos/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        toasts?.classList.add('opacity-100')
        if (toasts) {
          toasts.textContent = 'Todo Deleted successfully ❌'
        }
        setRemovingId(id);
      window.setTimeout(() => {
        setTodos((prev) => prev.filter((t) => t.id !== id));
        setRemovingId(null);
      }, 280);
      };
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        toasts?.classList.remove('opacity-100');
      }, 2500);
    }
  };

  return (
    <div className="min-h-screen w-full bg-stone-50 dark:bg-black text-stone-900 transition-colors duration-500">
      {/* Ambient backdrop */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full !bg-emerald-200/30 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full !bg-sky-200/30 blur-3xl" />
      </div>
        <span id='toast' className='absolute top-5 right-5 bg-white shadow-xl border border-dashed border-stone-500 px-3 py-2 rounded-lg font-bold transition-opacity opacity-0'></span>

      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-6 sm:px-6 sm:py-10 lg:max-w-3xl">
        {/* Header */}
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-900 text-stone-50 shadow-sm dark:bg-white transition-colors">
              <ListTodo className="h-5 w-5 text-stone-50 dark:text-stone-900" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl text-stone-900 dark:text-stone-50">
                Tasks
              </h1>
              <p className="text-sm text-stone-500 dark:text-stone-400">
                {counts.active} active · {counts.completed} done
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>themeToggle()}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-lg border dark:border-stone-200 dark:bg-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-stone-200 border-stone-700 bg-stone-900 text-stone-50 cursor-pointer">
              {mounted && (
                theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />
              )}
            </button>
            <button
              onClick={openCreate}
              className="flex h-10 items-center gap-2 rounded-lg bg-stone-900 dark:bg-stone-50 px-4 text-sm font-medium text-stone-50 dark:text-stone-900 shadow-sm transition-all duration-200 ease-out hover:bg-stone-800 dark:hover:bg-stone-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Todo</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </header>

        {/* Content with view transitions */}
        <div className="relative mt-6 flex-1">
          {/* ----------------------- LIST VIEW ----------------------- */}
          <div
            className={`transition-all duration-300 ease-in-out ${
              view === 'list'
                ? 'translate-y-0 opacity-100'
                : 'pointer-events-none absolute inset-0 translate-y-2 opacity-0'
            }`}
          >
            {/* Filter pills */}
            <div className="mb-4 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-600 bg-white dark:bg-stone-900 p-1 shadow-sm">
              {FILTERS.map((f) => {
                const active = filter === f.value;
                const Icon = f.icon;
                return (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer ${
                      active
                        ? 'bg-stone-900 dark:bg-stone-50 text-stone-50 dark:text-stone-900 shadow-sm'
                        : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {f.label}
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[0.68rem] font-semibold tabular-nums ${
                        active
                          ? 'bg-white/15 dark:bg-stone-800 text-stone-50'
                          : 'bg-stone-100 dark:bg-stone-200 text-stone-500'
                      }`}
                    >
                      {counts[f.value]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Todo list */}
            {visibleTodos.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {visibleTodos.map((todo, i) => {
                  const priority = PRIORITY_META[todo.priority];
                  const category = CATEGORY_META[todo.category];
                  return (
                    <div
                      key={todo.id}
                      className={`transition-all duration-300 ease-out ${
                        removingId === todo.id
                          ? 'translate-x-4 scale-[0.98] opacity-0'
                          : 'translate-x-0 scale-100 opacity-100'
                      }`}
                    >
                      <div
                        className={`group relative flex flex-col gap-3 rounded-xl border border-stone-200 dark:border-stone-600 bg-white dark:bg-stone-900 p-4 shadow-sm transition-all duration-300 ease-out sm:flex-row sm:items-center hover:-translate-y-0.5 hover:shadow-md hover:border-stone-900/20 dark:hover:border-stone-400 animate-[fadeSlideIn_0.35s_ease-out_both] ${
                          todo.completed ? 'opacity-70' : ''
                        }`}
                        style={{
                          animationDelay: `${Math.min(i * 45, 360)}ms`,
                        }}
                      >
                        {/* Priority accent bar */}
                        <span
                          className={`absolute left-0 top-4 h-[calc(100%-2rem)] w-1 rounded-full transition-opacity duration-200 ${
                            priority.dot
                          } ${todo.completed ? 'opacity-30' : 'opacity-100'}`}
                          aria-hidden
                        />

                        {/* Completion toggle */}
                        <button
                          onClick={() => handleToggle(todo.id)}
                          aria-label={
                            todo.completed ? 'Mark as not done' : 'Mark as done'
                          }
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 ease-out active:scale-[0.85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer ${
                            todo.completed
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-stone-300 bg-transparent hover:border-emerald-500/70 hover:bg-emerald-500/10'
                          }`}
                        >
                          <Check
                            className={`h-3.5 w-3.5 transition-all duration-200 ${
                              todo.completed
                                ? 'scale-100 opacity-100'
                                : 'scale-0 opacity-0'
                            }`}
                            strokeWidth={3}
                          />
                        </button>

                        {/* Main content */}
                        <div className="min-w-0 flex-1 pl-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-[0.95rem] text-stone-800 dark:text-stone-200 font-medium leading-snug transition-all duration-300 ${
                                todo.completed
                                  ? 'text-stone-500 line-through'
                                  : ''
                              }`}
                            >
                              {todo.title}
                            </h3>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.68rem] font-medium ${priority.badge}`}
                            >
                              <span
                                className={`mr-1 h-1.5 w-1.5 rounded-full ${priority.dot}`}
                              />
                              {priority.label}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.68rem] font-medium ${category.badge}`}
                            >
                              {category.label}
                            </span>
                          </div>
                          {todo.description && (
                            <p
                              className={`mt-1 text-sm text-stone-500 transition-all duration-300 ${
                                todo.completed ? 'line-through' : ''
                              }`}
                            >
                              {todo.description}
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                          <button
                            onClick={() => openEdit(todo)}
                            aria-label="Edit todo"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 transition-all duration-200 ease-out hover:bg-stone-100 hover:text-stone-900 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(todo.id)}
                            aria-label="Delete todo"
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 transition-all duration-200 ease-out hover:bg-rose-500/10 hover:text-rose-600 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              loading ? (
                <div className="flex flex-col items-center justify-center bg-stone-50 px-6 py-16 text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-e-transparent align-[-0.125em]  text-black motion-reduce:animate-[spin_0.2s_linear_infinite]" role="status">
                    <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]" >Loading...</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white/50 dark:bg-stone-900 px-6 py-16 text-center shadow-sm">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-stone-500 dark:bg-stone-50">
                  <Inbox className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-stone-900 dark:text-stone-50 font-medium">
                  {filter === 'completed'
                    ? 'Nothing completed yet'
                    : filter === 'active'
                      ? 'No active tasks'
                      : 'No todos yet'}
                </h3>
                <p className="mt-1 max-w-xs text-sm text-stone-500">
                  {filter === 'completed'
                    ? 'Completed tasks will show up here once you check them off.'
                    : 'Stay organized and get started by creating your first todo.'}
                </p>
                <button
                  onClick={openCreate}
                  className="mt-5 flex h-10 items-center gap-2 rounded-lg bg-stone-900 dark:bg-stone-50 px-4 text-sm font-medium text-stone-50 dark:text-stone-900 shadow-sm transition-all duration-200 ease-out hover:bg-stone-800 dark:hover:bg-stone-100 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Create a Todo
                </button>
              </div>
              )
            )}
          </div>

          {/* --------------------- CREATE / EDIT VIEW --------------------- */}
          <div
            className={`transition-all duration-300 ease-in-out ${
              view !== 'list'
                ? 'translate-y-0 opacity-100'
                : 'pointer-events-none absolute inset-0 -translate-y-2 opacity-0'
            }`}
          >
            <div className="rounded-xl border border-stone-200 dark:border-stone-500 bg-white dark:bg-stone-900 p-5 shadow-sm sm:p-6">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-6"
                aria-label={
                  view === 'edit' ? 'Edit todo form' : 'Create todo form'
                }
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-50 tracking-tight">
                      {view === 'edit' ? 'Edit Todo' : 'New Todo'}
                    </h2>
                    <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
                      {view === 'edit'
                        ? 'Update the details below and save your changes.'
                        : 'Fill in the details below to add a new task.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setView('list');
                    }}
                    aria-label="Close"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 dark:text-stone-400 transition-all duration-200 ease-out hover:bg-stone-100 hover:text-stone-900 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Title */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="todo-title" className="text-sm text-stone-900 dark:text-stone-50 font-medium">
                    Title <span className="text-rose-500 dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="todo-title"
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, title: e.target.value }))
                    }
                    autoFocus
                    placeholder="e.g. Finish quarterly report"
                    className={`h-11 w-full rounded-lg border bg-white dark:bg-stone-800 px-3.5 text-sm text-stone-900 dark:text-stone-50 transition-all duration-200 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                      titleError
                        ? 'border-rose-400 focus-visible:ring-rose-500'
                        : 'border-stone-200 focus-visible:border-stone-400'
                    }`}
                  />
                  {titleError && (
                    <p className="text-xs text-rose-500">A title is required.</p>
                  )}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="todo-description"
                    className="text-sm font-medium text-stone-900 dark:text-stone-50"
                  >
                    Notes{' '}
                    <span className="text-stone-400 dark:text-stone-500">(optional)</span>
                  </label>
                  <textarea
                    id="todo-description"
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    rows={4}
                    placeholder="Add any extra context, links, or reminders…"
                    className="w-full resize-none rounded-lg border border-stone-200 dark:border-stone-400 bg-white dark:bg-stone-800 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-50 transition-all duration-200 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:border-stone-400"
                  />
                </div>

                {/* Priority */}
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-1.5 text-sm text-stone-900 dark:text-stone-50 font-medium">
                    <Flag className="h-3.5 w-3.5 text-stone-500 dark:text-stone-50" />
                    Priority
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {PRIORITY_OPTIONS.map((p) => {
                      const meta = PRIORITY_META[p];
                      const active = form.priority === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setForm((f) => ({ ...f, priority: p }))
                          }
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                            active
                              ? 'border-stone-900/20 bg-stone-100 dark:bg-stone-200'
                              : 'border-stone-200 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 hover:bg-stone-100 dark:hover:bg-stone-700'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${meta.dot}`}
                          />
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category */}
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-1.5 text-sm text-stone-900 dark:text-stone-50 font-medium">
                    <Folder className="h-3.5 w-3.5 text-stone-500 dark:text-stone-50" />
                    Category
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((c) => {
                      const meta = CATEGORY_META[c];
                      const active = form.category === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            setForm((f) => ({ ...f, category: c }))
                          }
                          className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                            active
                              ? `border-transparent dark:font-bold dark:bg-stone-200 ${meta.badge}`
                              : 'border-stone-200 bg-white dark:bg-stone-800 text-stone-500 dark:text-stone-50 hover:bg-stone-100 dark:hover:bg-stone-700 hover:text-stone-900 dark:hover:text-stone-50'
                          }`}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer actions */}
                <div className="mt-auto flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setView('list');
                    }}
                    className="h-11 rounded-lg border border-stone-200 bg-white px-5 text-sm font-medium transition-all duration-200 ease-out hover:bg-stone-100 hover:text-stone-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex h-11 items-center justify-center gap-2 rounded-lg bg-stone-900 dark:bg-stone-50 px-5 text-sm font-medium text-stone-50 dark:text-stone-900 transition-all duration-200 ease-out hover:bg-stone-800 dark:hover:bg-stone-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    {view === 'edit' ? 'Save Changes' : 'Add Todo'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-stone-400">
          A calm space for your tasks
        </footer>
      </div>
    </div>
  );
}
