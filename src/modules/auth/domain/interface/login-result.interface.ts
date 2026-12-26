export interface LoginResult {
  token: string;
  user: { id: string; firstName: string; lastName: string; role: string };
}
