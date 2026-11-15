export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthTenant {
  id: string;
  name: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  tenant: AuthTenant;
}
