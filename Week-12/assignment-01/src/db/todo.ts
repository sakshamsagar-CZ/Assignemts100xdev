import { client } from "..";

export interface TODO { id: number; title: string; description: string; done: boolean; user_id: number }

export async function createTodo(userId: number, title: string, description: string): Promise<TODO> {
  const result = await client.query<TODO>(
    "INSERT INTO todos (user_id, title, description) VALUES ($1, $2, $3) RETURNING *",
    [userId, title, description]
  );
  return result.rows[0];
}

export async function updateTodo(todoId: number): Promise<TODO | undefined> {
  const result = await client.query<TODO>(
    "UPDATE todos SET done = TRUE WHERE id = $1 RETURNING *", [todoId]
  );
  return result.rows[0];
}

export async function getTodos(userId: number): Promise<TODO[]> {
  const result = await client.query<TODO>("SELECT * FROM todos WHERE user_id = $1 ORDER BY id", [userId]);
  return result.rows;
}
