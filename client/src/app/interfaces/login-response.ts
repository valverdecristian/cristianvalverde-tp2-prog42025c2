export interface LoginResponse {
  message: string;
  data: {
    token?: string;
    usuario?: any;
  };
}
