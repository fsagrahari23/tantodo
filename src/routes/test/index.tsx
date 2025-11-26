import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { LoadingSwap } from '@/components/ui/loading-swap'
import { db } from '@/db'
import { todos } from '@/db/schema'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { ArrowLeftIcon, Link, PlusIcon } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import z from "zod"


export const Route = createFileRoute('/test/')({ component: RouteCompnent })

const addTodo = createServerFn({ method: "POST" }).inputValidator(z.object({ name: z.string().min(1) })).handler(async ({ data }) => {
    await db.insert(todos).values({ ...data, isComplete: false })
    redirect({ to: '/' })
})


function RouteCompnent() {
    return <div>
        <Button asChild variant="ghost" size="sm" className='text-muted-foreground'>
            <Link to="/">
                <ArrowLeftIcon></ArrowLeftIcon>Todo List
            </Link>
        </Button>
        <Card>
            <CardHeader>
                <CardTitle>
                    Add New Todo
                </CardTitle>
                <CardDescription>
                    Create a new task to add to your todo list
                </CardDescription>
            </CardHeader>
            <CardContent>
                <TodoForm />
            </CardContent>

        </Card>
    </div>
}

const TodoForm = () => {
    const nameRef = useRef<HTMLInputElement>(null)
    const [loading, setLoading] = useState<boolean>(false);
    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const name = nameRef.current?.value;
        if (!name) return;
        setLoading(true)
        await addTodo({ data: { name } })
        setLoading(false)
    }
    // useEffect(()=>{
    //   nameRef.current?.setAttribute('focus')
    // },[])
    return (
        <form onSubmit={onSubmit} className='flex gap-2'>
            <Input autoFocus ref={nameRef} placeholder='Enter your todo...' className='flex-1' aria-label='Name' />
            <Button type='submit' disabled={loading}>
                <LoadingSwap isLoading={loading} className='flex gap-2 items-center'>
                    <PlusIcon></PlusIcon>Add
                </LoadingSwap>
            </Button>
        </form>
    )
}