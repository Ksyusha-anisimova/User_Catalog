export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
  phone?: string;
  age?: number;
  company?: {
    title?: string;
    name?: string;
  };
  address?: {
    city?: string;
    state?: string;
  };
};

export type UsersResponse = {
  users: User[];
  total: number;
  skip: number;
  limit: number;
};
