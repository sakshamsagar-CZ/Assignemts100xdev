import { client } from "..";

export interface User { id: number; username: string; password: string; name: string }

export async function createUser(username: string, password: string, name: string): Promise<User> {
  const result = await client.query<User>(
    "INSERT INTO users (username, password, name) VALUES ($1, $2, $3) RETURNING *",
    [username, password, name]
  );
  return result.rows[0];
}

export async function getUser(userId: number): Promise<User | undefined> {
  const result = await client.query<User>("SELECT * FROM users WHERE id = $1", [userId]);
  return result.rows[0];
}
