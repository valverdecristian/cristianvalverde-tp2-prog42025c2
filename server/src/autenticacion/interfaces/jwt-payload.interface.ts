export interface JwtPayload {
  id: string;
  username: string;
  perfil: string;
  iat?: number;
  exp?: number;
}