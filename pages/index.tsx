import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useStore } from '../store/store';

interface Task {
  title: string
  state: string
  id: null | undefined
}

function Home() {
  const tasks: Task[] = useStore((store: any) => store.tasks);
  const router = useRouter();

  useEffect(() => {
    if (router.pathname === "/") {
      router.push('/login');
    }
  }, [router]);

  return (
    <div>
      {tasks?.map(({ title, state, id }) => (
        <div key={id}>
          title:
          {title}
          <br />
          state:
          {state}
        </div>
      ))}
    </div>
  );
}

export default Home;
