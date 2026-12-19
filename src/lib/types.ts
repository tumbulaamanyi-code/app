export type Role = "super_admin" | "seller" | "buyer" | "blocker";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  blocked: boolean;
  createdAt: string;
};

export type Product = {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  blocked: boolean;
  createdAt: string;
};

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  sellerId: string;
};

export type Order = {
  id: string;
  buyerId: string;
  buyerName: string;
  items: OrderItem[];
  total: number;
  status: "pending" | "paid" | "shipped" | "cancelled";
  createdAt: string;
};

export type Session = {
  token: string;
  userId: string;
  createdAt: string;
};

export type DB = {
  users: User[];
  products: Product[];
  orders: Order[];
  sessions: Session[];
};

export type SafeUser = Omit<User, "passwordHash">;
