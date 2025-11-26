import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { db } from '@/db';
import { todos } from '@/db/schema';
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start';
import { eq } from 'drizzle-orm';
import { BookMarkedIcon, Delete, DeleteIcon, Edit, List, ListTodoIcon, PlusIcon, Trash2Icon } from "lucide-react"

import z from 'zod'
const serverFn = createServerFn({ method: "GET" }).handler(() => {
  return db.query.todos.findMany();
})


const deleteFn = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string().min(1) })).handler(async ({ data }) => {
  await db.delete(todos).where(eq(todos.id, data.id));
  return { error: false }
})

const markDoneFn = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string() })).handler(async ({ data }) => {
  await db.update(todos).set({ isComplete: true }).where(eq(todos.id, data.id))
  return;
})

export const Route = createFileRoute('/')({
  component: App, loader: () => {
    return serverFn()
  }
})

function App() {
  const todos = Route.useLoaderData()

  const totalCount = todos?.length || 0;
  const completedCount = todos?.filter((todo) => todo.isComplete).length || 0;

  return (
    <div className='min-h-screen container space-y-8'>
      <div className='flex justify-between items-center gap-4'>
        <div className='space-y-2'>
          <h1 className='text-4xl font-bold'>Todo List </h1>
          {
            totalCount > 0 && (
              <Badge variant="outline">
                {completedCount} of {totalCount} completed
              </Badge>
            )
          }


        </div>
        <div>
          <Button size={"sm"} asChild>
            <Link to="/todos/new">
              <PlusIcon />
              Add Todo
            </Link>
          </Button>
        </div>
      </div>
      <TodoListTable todos={todos} />
    </div>
  )
}


function TodoListTable({ todos }: {
  todos: {
    id: string,
    name: string,
    isComplete: boolean,
    createdAt: Date
  }[]
}) {

  const deleteTodo = useServerFn(deleteFn)
  const router = useRouter();
  const markAsDone = useServerFn(markDoneFn);
  if (todos.length == 0) {
    return <Empty className='border border-dashed'>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ListTodoIcon />
        </EmptyMedia>
        <EmptyTitle>
          No Todos
        </EmptyTitle>
        <EmptyDescription>
          Try adding a new todo
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div>
          <Button asChild>
            <Link to="/todos/new">
              <PlusIcon />
              Add Todo
            </Link>
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  }




  return (
    <div className="space-y-4">
      {todos && todos.map((item) => (
        <Card
          key={item.id}
          className="
        flex flex-col sm:flex-row justify-between sm:items-center 
        p-4 gap-4 m-2 
        hover:shadow-2xl shadow-amber-50 
        scale-100 hover:scale-105 transition-all
      "
        >
          <CardHeader className="flex-1 p-0">
            {
              !item.isComplete && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                  <Button onClick={async () => {
                    const res = await markAsDone({ data: { id: item.id } })
                    router.invalidate();
                    return res;
                  }
                  } variant="outline" size="sm">
                    Mark As Done <BookMarkedIcon className="ml-2" />
                  </Button>
                </div>
              )
            }
            {
              item.isComplete && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                 Completed
                </div>
              )
            }


            <CardTitle className="mt-2 text-lg sm:text-xl">
              {item.name}
            </CardTitle>

            <CardDescription className="text-sm">
              Created At: {new Date(item?.createdAt).toLocaleDateString()}
            </CardDescription>
          </CardHeader>

          <CardFooter className="flex gap-3 justify-end sm:justify-start p-0">
            {
              !item.isComplete && (
                <Button variant="outline" size="icon">
              <Link to="/todos/$id/edit" params={{ id: item.id }}>
                <Edit size={20} />
              </Link>
            </Button>
              )
            }
            <Button onClick={async () => {
              const res = await deleteTodo({ data: { id: item.id } })
              router.invalidate()
              return res
            }} variant="destructive" size="icon">
              <Trash2Icon size={20} />
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>


  )

}
