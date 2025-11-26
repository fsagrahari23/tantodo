import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { LoadingSwap } from '@/components/ui/loading-swap'
import { db } from '@/db'
import { todos } from '@/db/schema'
import { createFileRoute, notFound, redirect, useParams, useRouter } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { ArrowLeftIcon, Link, PlusIcon } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import z from "zod"
import { eq } from 'drizzle-orm'

const loaderFn = createServerFn({method:'GET'}).inputValidator((data:{id:string})=>data).handler(async({data})=>{
const todo = await db.query.todos.findFirst({
  where:eq(todos.id,data.id)
})
if(todo==null) throw notFound();
return todo;
})


export const Route = createFileRoute('/todos/$id/edit/')({ component: RouteCompnent,
  loader:async ({params})=>loaderFn({data:params})
 })


const editTodo = createServerFn({ method: "POST" }).inputValidator(z.object({ name: z.string().min(1),id:z.string() })).handler(async ({ data }) => {
    await db.update(todos).set({name:data.name}).where(eq(todos.id,data.id))
    return ;
})


function RouteCompnent() {
const todo = Route.useLoaderData();

    return <div>
        <Button asChild variant="ghost" size="sm" className='text-muted-foreground'>
            <Link to="/">
                <ArrowLeftIcon></ArrowLeftIcon>Todo List
            </Link>
        </Button>
        <Card>
            <CardHeader>
                <CardTitle>
                   Edit Todo - {todo.name}
                </CardTitle>
                <CardDescription>
                    Update the details of your todo item
                </CardDescription>
            </CardHeader>
            <CardContent>
                <TodoForm name={todo.name} id={todo.id}/>
            </CardContent>

        </Card>
    </div>
}

const TodoForm = ({name,id}:{name:string,id:string}) => {
  const router = useRouter()
  
  const nameRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const name = nameRef.current?.value
    if (!name) return

    setLoading(true)

    const res = await editTodo({ data: { name ,id} })

    setLoading(false)

    // 🔥 Client-side redirect (REQUIRED)
    router.navigate({ to: "/" })
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <Input autoFocus ref={nameRef} placeholder='Enter your todo...' className='flex-1' aria-label='Name' defaultValue={name} /> <Button type='submit' disabled={loading}> <LoadingSwap isLoading={loading} className='flex gap-2 items-center'> Save </LoadingSwap> </Button>
    </form>
  )
}