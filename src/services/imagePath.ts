const BASE_PATH = "/Menna/fujairah-photography-award";

export function imagePath(path: string): string {
  return process.env.NODE_ENV === "production"
    ? `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`
    : path;
}